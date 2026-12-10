import { useEffect, useState } from 'react'
import type { AppDefinition } from '../../apps/types'
import { MsnTrayIcon } from '../../apps/msn/MsnTrayIcon'
import type { WindowState } from './useWindowManager'

interface TaskbarProps {
  apps: AppDefinition[]
  windows: WindowState[]
  focusedId: string | null
  startOpen: boolean
  onToggleStart: () => void
  onTaskClick: (id: string) => void
  /** Clique no ícone do MSN da bandeja: abre/foca a janela. */
  onMsnClick: () => void
  /** false até a Biazinha mandar a 1ª mensagem; enquanto isso o ícone não é clicável. */
  msnReady: boolean
}

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(t)
  }, [])
  return now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export function Taskbar({
  apps,
  windows,
  focusedId,
  startOpen,
  onToggleStart,
  onTaskClick,
  onMsnClick,
  msnReady,
}: TaskbarProps) {
  const clock = useClock()

  return (
    <footer className="taskbar">
      <button
        className={`taskbar__start${startOpen ? ' is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={startOpen}
        onClick={onToggleStart}
      >
        <span className="taskbar__flag" aria-hidden="true" />
        <em>iniciar</em>
      </button>

      <div className="taskbar__tasks">
        {windows.map((w) => {
          const app = apps.find((a) => a.id === w.id)
          if (!app) return null
          const active = focusedId === w.id
          return (
            <button
              key={w.id}
              className={`taskbar__task${active ? ' is-active' : ''}`}
              onClick={() => onTaskClick(w.id)}
              title={app.title}
            >
              <span aria-hidden="true">{app.icon}</span>
              <span className="taskbar__label">{app.title}</span>
            </button>
          )
        })}
      </div>

      <div className="taskbar__tray">
        <MsnTrayIcon onClick={onMsnClick} disabled={!msnReady} />
        <span>{clock}</span>
      </div>
    </footer>
  )
}
