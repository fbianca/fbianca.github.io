import { useContext, useEffect, useRef } from 'react'
import { MSN_CONFIG } from '../../config/msn'
import { MsnAvatar } from './MsnAvatar'
import { MsnReadyContext } from './MsnReadyContext'
import { useMsnConversation } from './useMsnConversation'
import './msn.css'

const { contact, me, header } = MSN_CONFIG

/** Janela de conversa do MSN. A lógica do fluxo fica em useMsnConversation. */
export function MsnApp() {
  const onFirstMessage = useContext(MsnReadyContext)
  const { messages, typing, online, canReply, reply } = useMsnConversation(onFirstMessage)
  const logRef = useRef<HTMLDivElement>(null)

  // Rolagem suave até a última mensagem (ou até o aviso "digitando...").
  useEffect(() => {
    const el = logRef.current
    el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length, typing])

  return (
    <div className="msn">
      <header className="msn__header">
        {/* Avatares pequenos: só aparecem quando a janela é estreita (celular). */}
        <div className="msn__header-avatars">
          <MsnAvatar person={contact} size={36} />
          <MsnAvatar person={me} size={36} />
        </div>
        <div className="msn__header-info">
          <div>
            <strong>{contact.name}</strong>{' '}
            <span className={`msn__status${online ? '' : ' msn__status--offline'}`}>
              ({online ? header.status : header.statusOffline})
            </span>
          </div>
          <div className="msn__personal">{header.personalMessage}</div>
        </div>
      </header>

      <div className="msn__main">
        {/* Coluna de avatares à esquerda (some em janelas estreitas). */}
        <aside className="msn__side">
          <figure className="msn__person">
            <MsnAvatar person={contact} size={88} />
            <figcaption>{contact.name}</figcaption>
          </figure>
          <figure className="msn__person">
            <MsnAvatar person={me} size={88} />
            <figcaption>{me.name}</figcaption>
          </figure>
        </aside>

        <section className="msn__chat">
          <div className="msn__log" ref={logRef} role="log" aria-live="polite">
            {messages.map((m, i) => {
              // Como no MSN: "Fulana diz:" só quando muda quem está falando.
              const showName = i === 0 || messages[i - 1].side !== m.side
              const person = m.side === 'contact' ? contact : me
              return (
                <div key={m.id} className={`msn__msg msn__msg--${m.side}`}>
                  {showName && <div className="msn__who">{person.name} diz:</div>}
                  <div className="msn__text">{m.text}</div>
                </div>
              )
            })}
          </div>

          <div className="msn__typing" aria-live="polite">
            {typing && `${contact.name} está digitando...`}
          </div>

          <div className="msn__compose">
            <div className="msn__input">
              {canReply && (
                <>
                  <span className="msn__hint">Clique para responder:</span>
                  <button type="button" className="msn__reply" onClick={reply}>
                    {MSN_CONFIG.replyOption}
                  </button>
                </>
              )}
            </div>
            <button type="button" className="xp-btn msn__send" disabled={!canReply} onClick={reply}>
              Enviar
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
