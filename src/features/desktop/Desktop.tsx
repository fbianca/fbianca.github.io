import { useCallback, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { APPS } from '../../apps/registry'
import { StartMenu } from './StartMenu'
import { Taskbar } from './Taskbar'
import { XpWindow } from './XpWindow'
import { asset } from '../../lib/asset'
import { MSN_CONFIG } from '../../config/msn'
import { useMsnAutoOpen } from '../../apps/msn/useMsnAutoOpen'
import { MsnReadyContext } from '../../apps/msn/MsnReadyContext'
import { useWindowManager } from './useWindowManager'
import './desktop.css'

/** Arquivo em public/wallpaper/windows-xp.jpg (respeita o base do Vite / GitHub Pages). */
const WALLPAPER = `url("${asset('wallpaper/windows-xp.jpg')}")`

interface DesktopProps {
  onLogOff: () => void
}

export function Desktop({ onLogOff }: DesktopProps) {
  const wm = useWindowManager()
  // Após MSN_CONFIG.autoOpenDelaySeconds, abre a janela do MSN.
  useMsnAutoOpen(wm.open)
  // O ícone do MSN na bandeja só fica clicável depois da 1ª mensagem da Biazinha.
  const [msnReady, setMsnReady] = useState(false)
  const markMsnReady = useCallback(() => setMsnReady(true), [])
  const [startOpen, setStartOpen] = useState(false)
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null)
  const areaRef = useRef<HTMLDivElement>(null)

  const iconApps = APPS.filter((a) => a.desktopIcon !== false)

  return (
    <MsnReadyContext.Provider value={markMsnReady}>
    <motion.main
      className="desktop"
      style={{ '--wallpaper': WALLPAPER } as CSSProperties}
      initial={{ opacity: 0, scale: 1.06 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div
        ref={areaRef}
        className="desktop__area"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) setSelectedIcon(null)
        }}
      >
        <ul className="desktop__icons">
          {iconApps.map((app) => (
            <li key={app.id}>
              <button
                className={`dicon${selectedIcon === app.id ? ' is-selected' : ''}`}
                onClick={(e) => {
                  setSelectedIcon(app.id)
                  // toque (celular) abre com um clique; mouse usa duplo clique
                  if ((e.nativeEvent as PointerEvent).pointerType === 'touch') wm.open(app.id)
                }}
                onDoubleClick={() => wm.open(app.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') wm.open(app.id)
                }}
              >
                <span className="dicon__img" aria-hidden="true">{app.icon}</span>
                <span className="dicon__label">{app.title}</span>
              </button>
            </li>
          ))}
        </ul>

        <AnimatePresence>
          {wm.windows.map((w) => {
            const app = APPS.find((a) => a.id === w.id)
            if (!app) return null
            return (
              <XpWindow
                key={w.id}
                app={app}
                state={w}
                focused={wm.focusedId === w.id}
                boundsRef={areaRef}
                onFocus={() => {
                  setStartOpen(false)
                  wm.focus(w.id)
                }}
                onClose={() => wm.close(w.id)}
                onMinimize={() => wm.minimize(w.id)}
                onToggleMaximize={() => wm.toggleMaximize(w.id)}
              />
            )
          })}
        </AnimatePresence>
      </div>

      <StartMenu
        open={startOpen}
        apps={APPS}
        onLaunch={wm.open}
        onLogOff={onLogOff}
        onClose={() => setStartOpen(false)}
      />

      <Taskbar
        apps={APPS}
        windows={wm.windows}
        focusedId={wm.focusedId}
        startOpen={startOpen}
        onToggleStart={() => setStartOpen((v) => !v)}
        onTaskClick={(id) => wm.taskbarClick(id, wm.focusedId)}
        onMsnClick={() => {
          setStartOpen(false)
          wm.open(MSN_CONFIG.appId)
        }}
        msnReady={msnReady}
      />
    </motion.main>
    </MsnReadyContext.Provider>
  )
}
