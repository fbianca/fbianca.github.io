import { MSN_CONFIG } from '../../config/msn'
import { MsnLogo } from './MsnLogo'

interface MsnTrayIconProps {
  onClick: () => void
  /** true até a Biazinha mandar a 1ª mensagem: o ícone aparece, mas não dá para clicar. */
  disabled: boolean
}

/** Ícone do MSN na bandeja (ao lado do relógio), com o badge verde de "online" quando liberado. */
export function MsnTrayIcon({ onClick, disabled }: MsnTrayIconProps) {
  const label = disabled ? 'MSN Messenger' : `MSN Messenger - ${MSN_CONFIG.header.status}`
  return (
    <button
      type="button"
      className="tray-msn"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={disabled ? label : `${label}. Abrir conversa`}
    >
      <MsnLogo online={!disabled} />
    </button>
  )
}
