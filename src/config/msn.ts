/**
 * Configuração central do MSN Messenger.
 * Tudo que você provavelmente vai querer ajustar fica neste arquivo.
 *
 * Perspectiva: quem está olhando a tela é a Ferlita ("me"); a Biazinha é o
 * contato ("contact") que manda as mensagens.
 */

/** Quem fala: 'contact' = Biazinha, 'me' = Ferlita. */
export type MsnSide = 'contact' | 'me'

export interface MsnPerson {
  name: string
  /** Caminho dentro de /public. Se o arquivo não existir, aparece a inicial do nome. */
  avatarSrc: string
  /** Cor do placeholder (usada só quando a foto não existe). */
  color: string
}

const contact: MsnPerson = {
  name: 'Biazinha',
  avatarSrc: 'avatars/biamsn.jpg',
  color: '#d6407f',
}

const me: MsnPerson = {
  name: 'Ferlita',
  avatarSrc: 'avatars/fefemsn.jpeg',
  color: '#6a3fb5',
}

export const MSN_CONFIG = {
  /** Id usado no registro de apps (src/apps/registry.tsx) e no gerenciador de janelas. */
  appId: 'msn',

  /** Segundos na área de trabalho até a janela abrir sozinha. */
  autoOpenDelaySeconds: 33,

  contact,
  me,

  /** Texto exibido no cabeçalho da conversa. */
  header: {
    status: 'Online',
    /** Status mostrado (em cinza) depois que a Biazinha manda a última mensagem. */
    statusOffline: 'Offline',
    personalMessage: 'Remember every dream, the things we said. Our hope will never end <3',
  },

  /** Primeira mensagem, enviada pela Biazinha assim que a janela abre. */
  firstMessage: 'Fefe, ta por ai?',
  /** Pausa (ms) entre a janela abrir e a primeira mensagem chegar. */
  introDelayMs: 700,

  /** Tempo (ms) entre a ÚLTIMA mensagem do JSON e a Biazinha ficar Offline. */
  offlineDelayMs: 3000,

  /** Opção clicável que a Ferlita usa para responder. */
  replyOption: 'to sim miga, pode falar',

  /**
   * "Biazinha está digitando..." antes de cada parágrafo.
   * Duração = baseMs + (nº de caracteres × perCharMs) ± jitterMs, limitada a maxMs.
   */
  typing: {
    baseMs: 1200,
    perCharMs: 25,
    jitterMs: 600,
    maxMs: 6000,
    /** Pausa (ms) entre uma mensagem chegar e a próxima começar a ser digitada. */
    gapMs: 700,
  },

  /** Arquivos em public/sounds/ (veja README). */
  sounds: {
    /** Toca UMA vez: quando chega a primeira mensagem ("Fefe, ta por ai?"). */
    notification: 'sounds/msn-notification.mp3',
  },
} as const
