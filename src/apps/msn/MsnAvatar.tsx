import { useState, type CSSProperties } from 'react'
import { asset } from '../../lib/asset'
import type { MsnPerson } from '../../config/msn'

interface MsnAvatarProps {
  person: MsnPerson
  /** Lado em px. Se omitido, o tamanho vem do CSS (--msn-avatar-size), que pode ser responsivo. */
  size?: number
  /** Borda verde quando online (padrão) e cinza quando offline. */
  online?: boolean
}

/**
 * Avatar no estilo MSN (moldura com bevel). Se a foto não existir em /public,
 * mostra a inicial do nome sobre a cor da pessoa, então dá para testar sem imagens.
 */
export function MsnAvatar({ person, size, online = true }: MsnAvatarProps) {
  const [failed, setFailed] = useState(false)
  const style = size ? ({ '--msn-avatar-size': `${size}px` } as CSSProperties) : undefined

  return (
    <div className={`msn-avatar${online ? '' : ' msn-avatar--offline'}`} style={style} title={person.name}>
      {failed ? (
        <span
          className="msn-avatar__fallback"
          style={{ background: person.color }}
          aria-label={person.name}
        >
          {person.name.charAt(0).toUpperCase()}
        </span>
      ) : (
        <img
          src={asset(person.avatarSrc)}
          alt={person.name}
          draggable={false}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
