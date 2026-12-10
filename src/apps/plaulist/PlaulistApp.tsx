import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { asset } from '../../lib/asset'
import { PLAYLIST } from '../../data/plaulistData'
import { UnderConstruction } from '../../components/UnderConstruction'
import './plaulist.css'

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return '00:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

export function PlaulistApp() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState(false)
  /** Quando true, a nova faixa começa a tocar assim que carregar. */
  const autoplayRef = useRef(false)

  const track = PLAYLIST[index]

  // Janela fechada => o componente desmonta => pausa o áudio.
  // (Minimizar não desmonta a janela, então a música continua.)
  // O <audio> é o mesmo elemento durante toda a vida do componente (sem `key`),
  // então a referência capturada aqui continua válida no cleanup.
  useEffect(() => {
    const audio = audioRef.current
    return () => {
      audio?.pause()
    }
  }, [])

  // Ao trocar de faixa por clique/próxima/anterior, inicia a reprodução (se pedido).
  useEffect(() => {
    if (autoplayRef.current) {
      autoplayRef.current = false
      audioRef.current?.play().catch(() => setPlaying(false))
    }
  }, [index])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
    audio.muted = muted
  }, [volume, muted])

  const play = useCallback(() => {
    audioRef.current?.play().catch(() => setPlaying(false))
  }, [])

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) play()
    else audio.pause()
  }

  const select = (i: number, autoplay = true) => {
    const n = (i + PLAYLIST.length) % PLAYLIST.length
    autoplayRef.current = autoplay
    setError(false)
    setTime(0)
    setDuration(0)
    if (n === index) {
      // mesma faixa: reinicia
      const audio = audioRef.current
      if (audio) {
        audio.currentTime = 0
        if (autoplay) play()
      }
    } else {
      setIndex(n)
    }
  }

  const seek = (e: MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current
    if (!audio || !duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    audio.currentTime = ratio * duration
    setTime(audio.currentTime)
  }

  if (PLAYLIST.length === 0) return <UnderConstruction title="Plaulist" />

  const progress = duration ? (time / duration) * 100 : 0

  return (
    <div className="plaulist">
      {/* preload="none": não baixa nada até o usuário apertar play (bom para celular). */}
      <audio
        ref={audioRef}
        src={asset(`music/${track.file}`)}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEmptied={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onError={() => {
          setError(true)
          setPlaying(false)
        }}
        onEnded={() => select(index + 1)}
      />

      <div className="plaulist__lcd">
        <div className="plaulist__lcd-top">
          <span className="plaulist__time">{fmt(time)}</span>
          <div className={`plaulist__eq${playing ? ' is-playing' : ''}`} aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} style={{ animationDelay: `${(i * 97) % 600}ms` }} />
            ))}
          </div>
        </div>
        <div className="plaulist__marquee" title={`${track.title} - ${track.artist}`}>
          <span key={track.file}>
            {index + 1}. {track.title} - {track.artist}
          </span>
        </div>
        {error && (
          <div className="plaulist__error" role="alert">
            Arquivo não encontrado: public/music/{track.file}
          </div>
        )}
      </div>

      <div
        className="plaulist__seek"
        role="slider"
        aria-label="Progresso"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        tabIndex={0}
        onClick={seek}
        onKeyDown={(e) => {
          const audio = audioRef.current
          if (!audio) return
          if (e.key === 'ArrowRight') audio.currentTime = Math.min(duration, audio.currentTime + 5)
          if (e.key === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5)
        }}
      >
        <div className="plaulist__seek-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="plaulist__times">
        <span>{fmt(time)}</span>
        <span>{fmt(duration)}</span>
      </div>

      <div className="plaulist__controls">
        <button className="xp-btn" onClick={() => select(index - 1, playing)} aria-label="Anterior">
          ⏮
        </button>
        <button className="xp-btn plaulist__play" onClick={toggle} aria-label={playing ? 'Pausar' : 'Tocar'}>
          {playing ? '⏸' : '▶'}
        </button>
        <button className="xp-btn" onClick={() => select(index + 1, playing)} aria-label="Próxima">
          ⏭
        </button>

        <div className="plaulist__vol">
          <button
            className="xp-btn"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Ativar som' : 'Silenciar'}
          >
            {muted || volume === 0 ? '🔇' : '🔊'}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            aria-label="Volume"
            onChange={(e) => {
              setVolume(Number(e.target.value))
              setMuted(false)
            }}
          />
        </div>
      </div>

      <ul className="plaulist__list">
        {PLAYLIST.map((t, i) => (
          <li key={t.file}>
            <button
              className={`plaulist__item${i === index ? ' is-current' : ''}`}
              onClick={() => select(i)}
              aria-current={i === index}
            >
              <span className="plaulist__item-title">
                {i === index && playing ? '♪ ' : ''}
                {i + 1}. {t.title}
              </span>
              <span className="plaulist__item-artist">{t.artist}</span>
              {t.note && <span className="plaulist__item-note">“{t.note}”</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
