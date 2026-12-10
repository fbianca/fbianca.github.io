/**
 * Sprites do jogo: carregamento, animação e fallback.
 *
 *   - Imagens: public/assets/game/ (caminhos e tamanhos em src/config/superMigas.ts).
 *   - Se uma imagem faltar ou falhar ao carregar (onerror), o jogo usa os frames que
 *     carregaram; se nenhum carregar, desenha o personagem fofo em vetor (drawChibi).
 *     Nunca aparece ícone de imagem quebrada.
 */
import { asset } from '../../lib/asset'
import { SPRITE_DIR, SPRITES, type SheetConfig } from '../../config/superMigas'

const TAU = Math.PI * 2

// ---------------------------------------------------------------------------
// Carregamento
// ---------------------------------------------------------------------------

type FrameState = 'loading' | 'ok' | 'failed'

interface Frame {
  img: HTMLImageElement
  state: FrameState
}

/** Uma animação: vários frames da mesma imagem (ex.: superbia-flying1..3). */
export interface Sheet {
  cfg: SheetConfig
  frames: Frame[]
}

export interface Sprites {
  bia: Sheet
  fefe: Sheet
  hug: Sheet
  seal: Sheet
}

function loadSheet(cfg: SheetConfig): Sheet {
  const frames = cfg.files.map((file): Frame => {
    const img = new Image()
    const frame: Frame = { img, state: 'loading' }
    img.onload = () => {
      frame.state = img.naturalWidth > 0 ? 'ok' : 'failed'
    }
    img.onerror = () => {
      frame.state = 'failed'
    }
    img.src = asset(`${SPRITE_DIR}/${file}`)
    return frame
  })
  return { cfg, frames }
}

/** Começa a baixar todos os sprites (o abraço também, para não piscar no final). */
export function loadSprites(): Sprites {
  return {
    bia: loadSheet(SPRITES.bia),
    fefe: loadSheet(SPRITES.fefe),
    hug: loadSheet(SPRITES.hug),
    seal: loadSheet(SPRITES.seal),
  }
}

// ---------------------------------------------------------------------------
// Desenho dos sprites
// ---------------------------------------------------------------------------

/** 'ready' = desenhou; 'loading' = ainda baixando; 'failed' = nenhum frame carregou (use o fallback). */
export type SheetStatus = 'ready' | 'loading' | 'failed'

export interface SheetDraw {
  /** Tempo de animação (s). */
  t: number
  x: number
  y: number
  /** 'center': (x, y) é o centro da imagem. 'bottom': (x, y) é o meio dos pés. */
  anchor: 'center' | 'bottom'
  /** Inclinação (rad), ao redor do ponto de ancoragem. */
  tilt?: number
  alpha?: number
  /** Multiplicador extra de tamanho (ex.: efeito "pop"). */
  scale?: number
}

/** Frame atual: vai-e-volta (1,2,3,2,1,...) ou ciclo (1,2,3,1,2,3,...), conforme `loop`. */
function frameIndex(t: number, fps: number, count: number, loop: 'pingpong' | 'cycle'): number {
  if (count <= 1) return 0
  if (loop === 'cycle') return Math.floor(t * fps) % count
  const period = count * 2 - 2
  const step = Math.floor(t * fps) % period
  return step < count ? step : period - step
}

export function drawSheet(ctx: CanvasRenderingContext2D, sheet: Sheet, o: SheetDraw): SheetStatus {
  const ready = sheet.frames.filter((f) => f.state === 'ok')
  if (ready.length === 0) {
    return sheet.frames.some((f) => f.state === 'loading') ? 'loading' : 'failed'
  }

  const img = ready[frameIndex(Math.max(0, o.t), sheet.cfg.fps, ready.length, sheet.cfg.loop ?? 'pingpong')].img
  // "contain": cabe inteira na caixa, sem distorcer, usando o tamanho real do arquivo.
  const { box } = sheet.cfg
  const k = Math.min(box.w / img.naturalWidth, box.h / img.naturalHeight) * (o.scale ?? 1)
  const w = img.naturalWidth * k
  const h = img.naturalHeight * k

  ctx.save()
  ctx.imageSmoothingQuality = 'high'
  ctx.globalAlpha = o.alpha ?? 1
  ctx.translate(o.x, o.y)
  if (o.tilt) ctx.rotate(o.tilt)
  ctx.drawImage(img, -w / 2, o.anchor === 'bottom' ? -h : -h / 2, w, h)
  ctx.restore()
  return 'ready'
}

// ---------------------------------------------------------------------------
// Fallback vetorial (usado só quando os sprites não carregam)
// ---------------------------------------------------------------------------

export interface ChibiLook {
  skin: string
  hair: string
  suit: string
  /** Cor do detalhe (emblema, botinhas). */
  trim: string
  /** Cor da capa; null = sem capa. */
  cape: string | null
  /** Maria-chiquinha / rabo de cavalo. */
  tail: boolean
}

export const BIA_LOOK: ChibiLook = {
  skin: '#ffd9bf',
  hair: '#3b2a22',
  suit: '#3d7be0',
  trim: '#ffd34d',
  cape: '#e8365d',
  tail: true,
}

export const FERNANDA_LOOK: ChibiLook = {
  skin: '#ffd9bf',
  hair: '#6b3fa0',
  suit: '#ff8fc2',
  trim: '#ffffff',
  cape: null,
  tail: true,
}

export type Pose = 'fly' | 'stand' | 'hug'
export type Who = 'bia' | 'fernanda'

export interface ChibiOpts {
  /** Tempo de animação (s). */
  t: number
  pose: Pose
  /** 1 = olhando para a direita, -1 = para a esquerda. */
  facing: 1 | -1
  /** Inclinação em radianos. */
  tilt?: number
  scale?: number
}

/** Desenha o chibi vetorial centrado em (x, y). Os pés ficam ~25 px (× scale) abaixo do centro. */
export function drawChibi(
  ctx: CanvasRenderingContext2D,
  who: Who,
  x: number,
  y: number,
  o: ChibiOpts,
): void {
  const look = who === 'bia' ? BIA_LOOK : FERNANDA_LOOK
  const { t, pose } = o
  const wave = Math.sin(t * 10)

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(o.facing * (o.scale ?? 1), o.scale ?? 1)
  ctx.rotate(o.tilt ?? 0)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Capa (atrás de tudo), balançando
  if (look.cape) {
    const len = pose === 'fly' ? 30 : 14
    ctx.fillStyle = look.cape
    ctx.beginPath()
    ctx.moveTo(-4, 0)
    ctx.quadraticCurveTo(-len * 0.6, 2 + wave * 3, -len, 8 + wave * 5)
    ctx.lineTo(-len * 0.8, 22 + wave * 3)
    ctx.quadraticCurveTo(-6, 22, -3, 16)
    ctx.closePath()
    ctx.fill()
  }

  // Pernas: voando ficam para trás; em pé ficam retas
  ctx.strokeStyle = look.skin
  ctx.lineWidth = 4
  ctx.beginPath()
  if (pose === 'fly') {
    ctx.moveTo(-2, 16)
    ctx.lineTo(-14, 22 + wave * 2)
    ctx.moveTo(2, 16)
    ctx.lineTo(-10, 27 - wave * 2)
  } else {
    ctx.moveTo(-3, 16)
    ctx.lineTo(-3, 25)
    ctx.moveTo(3, 16)
    ctx.lineTo(3, 25)
  }
  ctx.stroke()

  // Corpinho
  ctx.fillStyle = look.suit
  ctx.beginPath()
  ctx.ellipse(0, 9, 7, 9, 0, 0, TAU)
  ctx.fill()
  ctx.fillStyle = look.trim
  ctx.beginPath()
  ctx.arc(1, 9, 2.6, 0, TAU)
  ctx.fill()

  // Braço: à frente (voando), solto (em pé) ou envolvendo a amiga (abraço)
  ctx.strokeStyle = look.skin
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(3, 5)
  if (pose === 'fly') ctx.lineTo(18, 0)
  else if (pose === 'hug') ctx.lineTo(19, 8)
  else ctx.lineTo(8, 13 + wave)
  ctx.stroke()

  // Rabinho de cabelo (atrás da cabeça)
  ctx.fillStyle = look.hair
  if (look.tail) {
    ctx.beginPath()
    ctx.arc(-13, -6 + Math.sin(t * 6) * 1.5, 5, 0, TAU)
    ctx.fill()
  }
  ctx.beginPath()
  ctx.arc(-1, -10, 14, 0, TAU)
  ctx.fill()

  // Cabeça + franja
  ctx.fillStyle = look.skin
  ctx.beginPath()
  ctx.arc(1, -9, 12, 0, TAU)
  ctx.fill()
  ctx.fillStyle = look.hair
  ctx.beginPath()
  ctx.arc(1, -9, 12.6, Math.PI * 1.05, Math.PI * 1.95)
  ctx.quadraticCurveTo(7, -6, 1, -10)
  ctx.quadraticCurveTo(-5, -4, -11.4, -10.97)
  ctx.closePath()
  ctx.fill()

  // Carinha: olhos brilhantes, bochechas e sorriso
  ctx.fillStyle = '#2a1c1c'
  ctx.beginPath()
  ctx.arc(4, -7, 1.8, 0, TAU)
  ctx.arc(10, -7, 1.8, 0, TAU)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(4.6, -7.7, 0.6, 0, TAU)
  ctx.arc(10.6, -7.7, 0.6, 0, TAU)
  ctx.fill()
  ctx.fillStyle = 'rgba(255, 110, 150, 0.55)'
  ctx.beginPath()
  ctx.ellipse(2, -3, 2.6, 1.6, 0, 0, TAU)
  ctx.ellipse(11.5, -3, 2.2, 1.5, 0, 0, TAU)
  ctx.fill()
  ctx.strokeStyle = '#a33a3a'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.arc(7, -4.6, pose === 'hug' ? 2.8 : 2.1, Math.PI * 0.15, Math.PI * 0.85)
  ctx.stroke()

  ctx.restore()
}
