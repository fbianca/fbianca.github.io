import { useCallback, useEffect, useRef, useState } from 'react'
import { MSN_CONFIG, type MsnSide } from '../../config/msn'
import { playSound } from '../../lib/sound'
import paragraphsJson from '../../data/msnMessages.json'

export interface MsnMessage {
  id: number
  side: MsnSide
  text: string
}

/** Parágrafos que a Biazinha envia depois da resposta da Ferlita (src/data/msnMessages.json). */
const PARAGRAPHS: string[] = paragraphsJson

/**
 * intro         -> aguardando a 1ª mensagem da Biazinha chegar
 * awaitingReply -> opção "to sim miga..." disponível para clicar
 * talking       -> Biazinha digitando/enviando os parágrafos do JSON
 */
type Phase = 'intro' | 'awaitingReply' | 'talking'

/** Tempo de "digitando...": base + proporcional ao texto + variação aleatória (veja MSN_CONFIG.typing). */
function typingDuration(text: string): number {
  const { baseMs, perCharMs, jitterMs, maxMs } = MSN_CONFIG.typing
  const jitter = (Math.random() * 2 - 1) * jitterMs
  return Math.max(500, Math.min(maxMs, baseMs + text.length * perCharMs + jitter))
}

/**
 * Máquina de estados da conversa. Todos os timers vivem em effects que limpam
 * o que agendaram, então fechar a janela (desmontar) cancela tudo.
 *
 * `onFirstMessage` é chamado quando a 1ª mensagem da Biazinha chega (libera o ícone da bandeja).
 */
export function useMsnConversation(onFirstMessage: () => void) {
  const [messages, setMessages] = useState<MsnMessage[]>([])
  const [phase, setPhase] = useState<Phase>('intro')
  const [nextIndex, setNextIndex] = useState(0)
  const [typing, setTyping] = useState(false)
  const [online, setOnline] = useState(true)
  const idRef = useRef(0)
  const onFirstMessageRef = useRef(onFirstMessage)
  onFirstMessageRef.current = onFirstMessage

  const push = useCallback((side: MsnSide, text: string) => {
    const id = idRef.current++
    setMessages((m) => [...m, { id, side, text }])
  }, [])

  // 1) Biazinha manda a primeira mensagem logo depois da janela abrir.
  //    É o ÚNICO momento com som; também libera o ícone da bandeja.
  useEffect(() => {
    if (phase !== 'intro') return
    const timer = setTimeout(() => {
      push('contact', MSN_CONFIG.firstMessage)
      playSound(MSN_CONFIG.sounds.notification)
      onFirstMessageRef.current()
      setPhase('awaitingReply')
    }, MSN_CONFIG.introDelayMs)
    return () => clearTimeout(timer)
  }, [phase, push])

  // 2) Para cada parágrafo: pausa curta -> "digitando..." -> mensagem enviada.
  useEffect(() => {
    if (phase !== 'talking' || nextIndex >= PARAGRAPHS.length) return
    const text = PARAGRAPHS[nextIndex]
    let typingTimer: ReturnType<typeof setTimeout> | undefined

    const gapTimer = setTimeout(() => {
      setTyping(true)
      typingTimer = setTimeout(() => {
        setTyping(false)
        push('contact', text)
        setNextIndex((i) => i + 1)
      }, typingDuration(text))
    }, MSN_CONFIG.typing.gapMs)

    return () => {
      clearTimeout(gapTimer)
      clearTimeout(typingTimer)
    }
  }, [phase, nextIndex, push])

  // 3) Depois da ÚLTIMA mensagem do JSON, a Biazinha fica Offline após offlineDelayMs.
  useEffect(() => {
    if (phase !== 'talking' || nextIndex < PARAGRAPHS.length) return
    const timer = setTimeout(() => setOnline(false), MSN_CONFIG.offlineDelayMs)
    return () => clearTimeout(timer)
  }, [phase, nextIndex])

  /** Ferlita clica na resposta pronta. */
  const reply = useCallback(() => {
    if (phase !== 'awaitingReply') return
    push('me', MSN_CONFIG.replyOption)
    setPhase('talking')
  }, [phase, push])

  return { messages, typing, online, canReply: phase === 'awaitingReply', reply }
}
