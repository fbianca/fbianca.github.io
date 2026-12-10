import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Avatar } from '../../components/Avatar'
import { USER } from '../../config/site'
import './login.css'

interface WelcomeScreenProps {
  onDone: () => void
  /** Duração em ms antes de ir para o desktop. */
  duration?: number
}

/** Tela "Bem-vinda" curtinha entre o login e o desktop. */
export function WelcomeScreen({ onDone, duration = 2200 }: WelcomeScreenProps) {
  useEffect(() => {
    const t = setTimeout(onDone, duration)
    return () => clearTimeout(t)
  }, [onDone, duration])

  return (
    <motion.main
      className="login welcome"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.08 }}
      transition={{ duration: 0.5 }}
    >
      <header className="login__top" />
      <section className="welcome__center">
        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="welcome__who"
        >
          <Avatar src={USER.avatarSrc} alt={`Avatar de ${USER.name}`} size={96} />
          <div>
            <h1 className="welcome__title">Bem-vinda, {USER.name}!</h1>
            <p className="welcome__sub">Carregando suas configurações pessoais...</p>
            <div className="welcome__bar" aria-hidden="true">
              <motion.span
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.1, ease: 'linear', repeat: Infinity }}
              />
            </div>
          </div>
        </motion.div>
      </section>
      <footer className="login__bottom" />
    </motion.main>
  )
}
