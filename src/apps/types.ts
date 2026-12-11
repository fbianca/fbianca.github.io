import type { ComponentType, ReactNode } from 'react'

/** Props que a janela repassa ao conteúdo do app. */
export interface AppComponentProps {
  /** true quando esta é a janela ativa (visível e em primeiro plano). */
  focused: boolean
}

/**
 * Contrato de um "app" do desktop. Para adicionar conteúdo novo:
 *   1. crie um componente em src/apps/<nome>/
 *   2. registre-o em src/apps/registry.tsx
 * Ícone na área de trabalho, entrada no menu Iniciar, janela e botão na
 * barra de tarefas são gerados automaticamente a partir do registro.
 */
export interface AppDefinition {
  id: string
  title: string
  icon: ReactNode
  /** Conteúdo da janela. */
  component: ComponentType<AppComponentProps>
  defaultSize?: { width: number; height: number }
  /** Altura ajustada ao conteúdo (limitada a 80vh, com scroll se passar disso). */
  autoHeight?: boolean
  /** Mostrar ícone na área de trabalho (padrão: true). */
  desktopIcon?: boolean
  /** Listar no menu Iniciar (padrão: true). */
  startMenu?: boolean
}
