import { useState } from 'react'
import { asset } from '../lib/asset'

interface AvatarProps {
  /** Caminho dentro de /public (ex.: 'avatars/kuromi.png'). */
  src?: string
  alt: string
  size?: number
}

/**
 * Avatar isolado: é o único lugar a mexer para trocar a imagem da Kuromi.
 * Basta salvar o arquivo em `public/avatars/kuromi.png` (ou mudar `USER.avatarSrc`).
 * Se a imagem não existir, mostra um placeholder desenhado em SVG.
 */
export function Avatar({ src, alt, size = 96 }: AvatarProps) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="avatar" style={{ width: size, height: size }}>
      {src && !failed ? (
        <img src={asset(src)} alt={alt} draggable={false} onError={() => setFailed(true)} />
      ) : (
        <KuromiPlaceholder label={alt} />
      )}
    </div>
  )
}

function KuromiPlaceholder({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={label}>
      <rect width="100" height="100" fill="#f3d9ff" />
      {/* capuz com orelhinhas */}
      <path d="M18 52 C14 22 28 8 36 14 C42 18 44 26 44 30 L56 30 C56 26 58 18 64 14 C72 8 86 22 82 52 Z" fill="#2b2038" />
      <ellipse cx="50" cy="58" rx="32" ry="28" fill="#2b2038" />
      {/* rosto */}
      <ellipse cx="50" cy="60" rx="24" ry="20" fill="#fff" />
      <circle cx="41" cy="58" r="2.6" fill="#2b2038" />
      <circle cx="59" cy="58" r="2.6" fill="#2b2038" />
      <ellipse cx="50" cy="64" rx="3" ry="2" fill="#ff7ab8" />
      {/* caveirinha rosa na testa */}
      <circle cx="50" cy="36" r="7" fill="#ff7ab8" />
      <circle cx="47.5" cy="35" r="1.4" fill="#2b2038" />
      <circle cx="52.5" cy="35" r="1.4" fill="#2b2038" />
    </svg>
  )
}
