import { type RefObject } from 'react'
import { motion, useDragControls } from 'framer-motion'
import type { AppDefinition } from '../../apps/types'
import type { WindowState } from './useWindowManager'

interface XpWindowProps {
  app: AppDefinition
  state: WindowState
  focused: boolean
  /** Área em que a janela pode ser arrastada. */
  boundsRef: RefObject<HTMLElement | null>
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  onToggleMaximize: () => void
}

export function XpWindow({
  app,
  state,
  focused,
  boundsRef,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
}: XpWindowProps) {
  const dragControls = useDragControls()
  const { width, height } = app.defaultSize ?? { width: 420, height: 300 }
  const autoHeight = app.autoHeight === true
  const Content = app.component
  const offset = (state.slot % 8) * 28

  return (
    <motion.section
      className={`xpwin${focused ? ' xpwin--focused' : ''}${state.maximized ? ' xpwin--max' : ''}${autoHeight ? ' xpwin--auto' : ''}`}
      style={{
        zIndex: state.z,
        left: 80 + offset,
        top: 30 + offset,
        width,
        height: autoHeight ? 'auto' : height,
        pointerEvents: state.minimized ? 'none' : 'auto',
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={
        state.minimized
          ? { opacity: 0, scale: 0.85, y: 120 }
          : { opacity: 1, scale: 1, y: 0 }
      }
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      drag={!state.maximized}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragConstraints={boundsRef}
      dragElastic={0}
      onPointerDownCapture={onFocus}
      aria-label={app.title}
      aria-hidden={state.minimized || undefined}
    >
      <header
        className="xpwin__bar"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return
          dragControls.start(e)
        }}
        onDoubleClick={onToggleMaximize}
      >
        <span className="xpwin__icon" aria-hidden="true">{app.icon}</span>
        <span className="xpwin__title">{app.title}</span>
        <div className="xpwin__btns">
          <button className="xpwin__btn" aria-label="Minimizar" onClick={onMinimize}>
            &#8212;
          </button>
          <button
            className="xpwin__btn"
            aria-label={state.maximized ? 'Restaurar' : 'Maximizar'}
            onClick={onToggleMaximize}
          >
            {state.maximized ? '❐' : '□'}
          </button>
          <button className="xpwin__btn xpwin__btn--close" aria-label="Fechar" onClick={onClose}>
            &#10005;
          </button>
        </div>
      </header>
      <div className="xpwin__body">
        <Content focused={focused} />
      </div>
    </motion.section>
  )
}
