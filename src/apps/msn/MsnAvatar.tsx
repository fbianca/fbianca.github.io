import { useState } from 'react'
import { asset } from '../../lib/asset'
import type { MsnPerson } from '../../config/msn'

interface MsnAvatarProps {
  person: MsnPerson
  /** Lado em px. */
  size?: number
}

/**
 * Avatar no estilo MSN (moldura com bevel). Se a foto não existir em /public,
 * mostra a inicial do nome sobre a cor da pessoa, então dá para testar sem imagens.
 */
export function MsnAvatar({ person, size = 80 }: MsnAvatarProps) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="msn-avatar" style={{ width: size, height: size }} title={person.name}>
      {failed ? (
        <span
          className="msn-avatar__fallback"
          style={{ background: person.color, fontSize: size * 0.45 }}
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
