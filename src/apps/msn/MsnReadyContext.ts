import { createContext } from 'react'

/**
 * Canal entre a conversa (dentro da janela do MSN) e a bandeja (na barra de tarefas).
 * A conversa chama isto quando a Biazinha manda a 1ª mensagem; o Desktop então
 * libera o clique no ícone do MSN. Sem Provider, vira uma função vazia.
 */
export const MsnReadyContext = createContext<() => void>(() => {})
