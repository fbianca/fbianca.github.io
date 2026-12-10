import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { AppComponentProps } from '../types'
import { START_LIVES, TARGET_SCORE, TEXT } from '../../config/superMigas'
import { WORLD_H, createGame, resizeGame, startGame, updateGame, type Phase } from './game'
import { render } from './render'
import { createSfx } from './sfx'
import { loadSprites } from './sprites'
import './superMigas.css'

/** Largura mínima do mundo: em telas estreitas (celular em pé) o jogo encolhe em vez de cortar o cenário. */
const MIN_WORLD_W = 400

/** Fatia do estado do jogo que a interface (HUD e telas) precisa acompanhar. */
interface Ui {
  phase: Phase
  score: number
  lives: number
  celebrate: boolean
}

const isTextField = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))

export function SuperMigasApp({ focused }: AppComponentProps) {
  // Objetos mutáveis do jogo ficam fora do estado do React: o loop os altera 60x/s.
  const [game] = useState(() => createGame(640))
  const [sfx] = useState(createSfx)
  const [sprites] = useState(loadSprites)

  const [ui, setUi] = useState<Ui>({ phase: 'idle', score: 0, lives: START_LIVES, celebrate: false })
  const [muted, setMuted] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  /** Escala mundo -> pixels CSS, e o retângulo do canvas (para converter o toque em coordenada do mundo). */
  const viewRef = useRef({ scale: 1 })
  const focusedRef = useRef(focused)
  focusedRef.current = focused

  // ---------- Loop de animação + redimensionamento ----------
  // O cleanup cancela o requestAnimationFrame, o ResizeObserver e libera o áudio,
  // então fechar a janela encerra tudo.
  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!stage || !canvas || !ctx) return

    const fit = () => {
      const cssW = Math.max(1, stage.clientWidth)
      const cssH = Math.max(1, stage.clientHeight)
      const scale = Math.min(cssH / WORLD_H, cssW / MIN_WORLD_W)
      const dpr = window.devicePixelRatio || 1
      const height = WORLD_H * scale
      canvas.width = Math.round(cssW * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${cssW}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0)
      viewRef.current.scale = scale
      resizeGame(game, cssW / scale)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(stage)

    let raf = 0
    let last = performance.now()
    let shown: Ui = { phase: 'idle', score: 0, lives: START_LIVES, celebrate: false }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      // dt limitado: se a aba ficar em segundo plano, o jogo não "pula" ao voltar.
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      // Sem foco (outra janela por cima ou minimizada), a partida em andamento fica em pausa.
      const running = game.phase === 'playing' || game.phase === 'approach'
      if (focusedRef.current || !running) updateGame(game, dt, sfx.play)
      render(ctx, game, sprites)

      // Só atualiza o React quando algo que a interface mostra realmente mudou.
      if (
        shown.phase !== game.phase ||
        shown.score !== game.score ||
        shown.lives !== game.lives ||
        shown.celebrate !== game.celebrate
      ) {
        shown = { phase: game.phase, score: game.score, lives: game.lives, celebrate: game.celebrate }
        setUi(shown)
      }
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      sfx.close()
    }
  }, [game, sfx, sprites])

  // ---------- Teclado ----------
  // Só vale para a janela ativa; ao perder o foco, as teclas "soltam" para não ficar travado subindo.
  useEffect(() => {
    if (!focused) {
      game.input.up = false
      game.input.down = false
      return
    }
    const set = (e: KeyboardEvent, down: boolean) => {
      if (isTextField(e.target)) return
      const k = e.key.toLowerCase()
      if (k === 'arrowup' || k === 'w') game.input.up = down
      else if (k === 'arrowdown' || k === 's') game.input.down = down
      else return
      e.preventDefault()
    }
    const onDown = (e: KeyboardEvent) => set(e, true)
    const onUp = (e: KeyboardEvent) => set(e, false)
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      game.input.up = false
      game.input.down = false
    }
  }, [focused, game])

  useEffect(() => sfx.setMuted(muted), [muted, sfx])

  // ---------- Arrastar o dedo/mouse na área do jogo ----------
  const dragTo = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    game.player.targetY = (e.clientY - rect.top) / viewRef.current.scale
  }
  const onCanvasDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (game.phase !== 'playing') return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragTo(e)
  }
  const onCanvasMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (game.player.targetY !== null) dragTo(e)
  }
  const stopDrag = () => {
    game.player.targetY = null
  }

  // ---------- Botões táteis Subir / Descer ----------
  const hold = (dir: 'up' | 'down') => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      game.input[dir] = true
    },
    onPointerUp: () => {
      game.input[dir] = false
    },
    onPointerCancel: () => {
      game.input[dir] = false
    },
  })

  const start = () => {
    sfx.unlock() // o clique libera o áudio no navegador
    startGame(game)
  }

  const progress = Math.min(100, (ui.score / TARGET_SCORE) * 100)
  const inRound = ui.phase === 'playing' || ui.phase === 'approach'
  const showPause = !focused && inRound

  return (
    <div className="sm">
      <header className="sm__hud">
        <div className="sm__score" aria-live="polite">
          <span>
            <strong>{ui.score}</strong> / {TARGET_SCORE}
          </span>
          <div
            className="sm__bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TARGET_SCORE}
            aria-valuenow={ui.score}
          >
            <i style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="sm__lives" aria-label={`${ui.lives} vidas`}>
          {Array.from({ length: START_LIVES }, (_, i) => (
            <span key={i} className={i < ui.lives ? 'is-full' : 'is-empty'} aria-hidden="true">
              {i < ui.lives ? '♥' : '♡'}
            </span>
          ))}
        </div>

        <button
          className="xp-btn sm__mute"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Ativar som' : 'Silenciar'}
          title={muted ? 'Ativar som' : 'Silenciar'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <button className="xp-btn" onClick={start}>
          {ui.phase === 'idle' ? TEXT.play : TEXT.restart}
        </button>
      </header>

      <div className="sm__stage" ref={stageRef}>
        <canvas
          ref={canvasRef}
          className="sm__canvas"
          onPointerDown={onCanvasDown}
          onPointerMove={onCanvasMove}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          aria-label="Área do jogo Super Migas"
        />

        {ui.phase === 'idle' && (
          <div className="sm__overlay">
            <div className="sm__card">
              <h2 className="sm__title">{TEXT.title}</h2>
              <p>{TEXT.intro}</p>
              <p className="sm__small">{TEXT.howTo}</p>
              <p className="sm__small">{TEXT.controls}</p>
              <button className="xp-btn sm__big" onClick={start}>
                {TEXT.play}
              </button>
            </div>
          </div>
        )}

        {ui.phase === 'lost' && (
          <div className="sm__overlay">
            <div className="sm__card">
              <h2 className="sm__title">{TEXT.lostTitle}</h2>
              <p>
                Você fez <strong>{ui.score}</strong> de {TARGET_SCORE} pontos. 💔
              </p>
              <button className="xp-btn sm__big" onClick={start} autoFocus>
                {TEXT.lostButton}
              </button>
            </div>
          </div>
        )}

        {ui.phase === 'hug' && ui.celebrate && (
          <div className="sm__win">
            <h2 className="sm__title">{TEXT.winTitle}</h2>
            <button className="xp-btn sm__big" onClick={start} autoFocus>
              {TEXT.winButton}
            </button>
          </div>
        )}

        {showPause && <div className="sm__pause">{TEXT.paused}</div>}

        {/* Botões táteis: só aparecem em telas de toque (pointer: coarse). */}
        {inRound && ui.phase === 'playing' && (
          <div className="sm__touch">
            <button className="sm__tbtn" aria-label="Subir" {...hold('up')}>
              ▲
            </button>
            <button className="sm__tbtn" aria-label="Descer" {...hold('down')}>
              ▼
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
