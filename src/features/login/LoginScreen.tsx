import { useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Avatar } from '../../components/Avatar'
import { PASSWORD_HINT, USER } from '../../config/site'
import { verifyPassword } from '../../lib/password'
import './login.css'

interface LoginScreenProps {
  onSuccess: () => void
}

export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [busy, setBusy] = useState(false)
  const card = useAnimationControls()
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (busy) return

    if (!password) {
      setError('Digite a senha para entrar.')
      void card.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4 } })
      return
    }

    setBusy(true)
    const ok = await verifyPassword(password)
    if (ok) {
      onSuccess()
      return
    }

    setError('Ops! Senha incorreta. Tente de novo, ou clique em "?" para ver uma dica.')
    setPassword('')
    setBusy(false)
    void card.start({ x: [0, -14, 14, -10, 10, -5, 5, 0], transition: { duration: 0.5 } })
    inputRef.current?.focus()
  }

  return (
    <motion.main
      className="login"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.5 }}
    >
      <header className="login__top" />

      <section className="login__middle">
        <div className="login__brand">
          <div className="login__logo" aria-hidden="true">
            <span className="login__flag">
              <i /> <i /> <i /> <i />
            </span>
            <span className="login__wordmark">
              Windows<sup>xp</sup>
            </span>
          </div>
          <p className="login__tagline">Para entrar, clique no seu nome de usuário</p>
        </div>

        <div className="login__divider" aria-hidden="true" />

        <motion.form className="login__card" animate={card} onSubmit={handleSubmit} noValidate>
          <Avatar src={USER.avatarSrc} alt={`Avatar de ${USER.name}`} size={84} />

          <div className="login__fields">
            <h1 className="login__user">{USER.name}</h1>

            <label className="login__label" htmlFor="password">
              Digite sua senha
            </label>
            <div className="login__row">
              <input
                id="password"
                ref={inputRef}
                className="login__input"
                type="password"
                autoComplete="off"
                autoFocus
                value={password}
                disabled={busy}
                aria-invalid={error ? true : undefined}
                aria-describedby="login-feedback"
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (error) setError(null)
                }}
              />
              <button
                type="submit"
                className="login__go"
                disabled={busy}
                aria-label="Entrar"
                title="Entrar"
              >
                &#10140;
              </button>
              <button
                type="button"
                className="login__hint-btn"
                aria-label="Ver dica de senha"
                aria-expanded={showHint}
                title="Ver dica"
                onClick={() => setShowHint((v) => !v)}
              >
                ?
              </button>
            </div>

            <div id="login-feedback" aria-live="polite">
              <AnimatePresence initial={false}>
                {error && (
                  <motion.p
                    key="error"
                    className="login__error"
                    role="alert"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    {error}
                  </motion.p>
                )}
                {showHint && (
                  <motion.p
                    key="hint"
                    className="login__hint"
                    initial={{ opacity: 0, scale: 0.92, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    <strong>Dica:</strong> {PASSWORD_HINT}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.form>
      </section>

      <footer className="login__bottom">
        <span className="login__shutdown" aria-hidden="true">
          
        </span>
        <span className="login__note">
          Explore a área de trabalho com carinho.
        </span>
      </footer>
    </motion.main>
  )
}
