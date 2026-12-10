import type { ReactNode } from 'react'

interface UnderConstructionProps {
  title: string
  children?: ReactNode
}

/** Conteúdo padrão para apps que ainda não têm material. */
export function UnderConstruction({ title, children }: UnderConstructionProps) {
  return (
    <div className="app-pad app-center">
      <div className="uc__icon" aria-hidden="true">🚧</div>
      <h2 className="app-title">{title}</h2>
      <p>Em construção... volte em breve!</p>
      {children}
    </div>
  )
}
