import { AnimatePresence, motion } from 'framer-motion'
import { Avatar } from '../../components/Avatar'
import { USER } from '../../config/site'
import type { AppDefinition } from '../../apps/types'

interface StartMenuProps {
  open: boolean
  apps: AppDefinition[]
  onLaunch: (id: string) => void
  onLogOff: () => void
  onClose: () => void
}

export function StartMenu({ open, apps, onLaunch, onLogOff, onClose }: StartMenuProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Clique fora fecha o menu */}
          <div className="startmenu__backdrop" onPointerDown={onClose} />
          <motion.div
            className="startmenu"
            role="menu"
            initial={{ opacity: 0, y: 20, scaleY: 0.92 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.16 }}
            style={{ transformOrigin: 'bottom left' }}
          >
            <div className="startmenu__head">
              <Avatar src={USER.avatarSrc} alt="" size={44} />
              <strong>{USER.name}</strong>
            </div>
            <ul className="startmenu__list">
              {apps.filter((app) => app.startMenu !== false).map((app) => (
                <li key={app.id}>
                  <button
                    role="menuitem"
                    className="startmenu__item"
                    onClick={() => {
                      onLaunch(app.id)
                      onClose()
                    }}
                  >
                    <span className="startmenu__icon" aria-hidden="true">{app.icon}</span>
                    {app.title}
                  </button>
                </li>
              ))}
            </ul>
            <div className="startmenu__foot">
              <button role="menuitem" className="startmenu__off" onClick={onLogOff}>
                <i aria-hidden="true" /> Fazer logoff
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
