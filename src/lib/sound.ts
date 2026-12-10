import { asset } from './asset'

/**
 * Toca um som de /public (ex.: 'sounds/msn-notification.mp3').
 * Nunca lança erro: navegador bloqueando áudio (autoplay) ou arquivo ausente
 * apenas resultam em silêncio.
 */
export function playSound(path: string, volume = 1): void {
  try {
    const audio = new Audio(asset(path))
    audio.volume = volume
    // play() retorna uma Promise que rejeita se o navegador bloquear o áudio.
    audio.play().catch(() => {})
  } catch {
    // ambiente sem suporte a Audio: ignora
  }
}
