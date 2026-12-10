/**
 * Logo do MSN desenhado em SVG (dois bonequinhos), com badge de status opcional.
 * O tamanho é `1em`, então herda o font-size de onde for usado (ícone da janela,
 * barra de tarefas, menu Iniciar, bandeja...).
 */
interface MsnLogoProps {
  /** Mostra a bolinha verde "online" no canto. */
  online?: boolean
}

export function MsnLogo({ online = false }: MsnLogoProps) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">
      {/* bonequinho verde (atrás) */}
      <circle cx="8" cy="7" r="3.6" fill="#7fba00" />
      <path d="M2 19 C2 13 5 11.5 8 11.5 C11 11.5 14 13 14 19 Z" fill="#4f9a00" />
      {/* bonequinho azul (na frente) */}
      <circle cx="15" cy="9" r="3.9" fill="#2a8fe8" />
      <path d="M8.5 22 C8.5 15.5 11.5 13.5 15 13.5 C18.5 13.5 21.5 15.5 21.5 22 Z" fill="#0a62c8" />
      {online && (
        <>
          <circle cx="19" cy="19" r="4.6" fill="#3fb618" stroke="#fff" strokeWidth="1.4" />
          <path
            d="M16.8 19 l1.7 1.7 l3 -3.2"
            fill="none"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  )
}
