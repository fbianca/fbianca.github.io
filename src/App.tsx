import { useCallback, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { LoginScreen } from './features/login/LoginScreen'
import { WelcomeScreen } from './features/login/WelcomeScreen'
import { Desktop } from './features/desktop/Desktop'

type Stage = 'login' | 'welcome' | 'desktop'

/** Máquina de estados simples: login -> welcome -> desktop. Sem roteador (ideal p/ GitHub Pages). */
export default function App() {
  const [stage, setStage] = useState<Stage>('login')
  const toDesktop = useCallback(() => setStage('desktop'), [])

  return (
    <AnimatePresence mode="wait">
      {stage === 'login' && <LoginScreen key="login" onSuccess={() => setStage('welcome')} />}
      {stage === 'welcome' && <WelcomeScreen key="welcome" onDone={toDesktop} />}
      {stage === 'desktop' && <Desktop key="desktop" onLogOff={() => setStage('login')} />}
    </AnimatePresence>
  )
}
