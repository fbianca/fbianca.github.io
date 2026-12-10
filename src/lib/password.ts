import { PASSWORD_CHECK } from '../config/site'

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')

/** Comparação sem retorno antecipado (tempo constante para strings do mesmo tamanho). */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** Compara a senha digitada com o hash configurado (PBKDF2 via Web Crypto). */
export async function verifyPassword(input: string): Promise<boolean> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(input), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: enc.encode(PASSWORD_CHECK.salt),
      iterations: PASSWORD_CHECK.iterations,
    },
    key,
    256,
  )
  return safeEqual(toHex(new Uint8Array(bits)), PASSWORD_CHECK.hashHex)
}
