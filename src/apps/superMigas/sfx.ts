/**
 * Efeitos sonoros sintetizados com Web Audio (sem arquivos de áudio).
 * Qualquer falha (navegador sem suporte ou bloqueando áudio) vira silêncio.
 */
import type { SfxEvent } from './game'

export interface Sfx {
  /** Chame dentro de um clique/toque para o navegador liberar o áudio. */
  unlock: () => void
  play: (event: SfxEvent) => void
  setMuted: (muted: boolean) => void
  /** Libera o AudioContext (ao fechar a janela). */
  close: () => void
}

export function createSfx(): Sfx {
  let ctx: AudioContext | null = null
  let muted = false

  const audio = (): AudioContext | null => {
    if (ctx) return ctx
    try {
      ctx = new AudioContext()
    } catch {
      ctx = null
    }
    return ctx
  }

  const tone = (
    c: AudioContext, freq: number, at: number, dur: number, type: OscillatorType, vol: number, endFreq?: number,
  ) => {
    const osc = c.createOscillator()
    const gain = c.createGain()
    const t0 = c.currentTime + at
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur)
    gain.gain.setValueAtTime(0.0001, t0)
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    osc.connect(gain).connect(c.destination)
    osc.start(t0)
    osc.stop(t0 + dur + 0.03)
  }

  return {
    unlock() {
      try {
        audio()?.resume().catch(() => {})
      } catch {
        // sem áudio: segue em silêncio
      }
    },

    play(event) {
      if (muted) return
      try {
        const c = audio()
        if (!c) return
        if (c.state === 'suspended') c.resume().catch(() => {})
        switch (event) {
          case 'mm': // pling curtinho
            tone(c, 880, 0, 0.09, 'sine', 0.1)
            tone(c, 1175, 0.06, 0.1, 'sine', 0.1)
            break
          case 'seal': // arpejo brilhante
            tone(c, 784, 0, 0.09, 'triangle', 0.12)
            tone(c, 988, 0.07, 0.09, 'triangle', 0.12)
            tone(c, 1319, 0.14, 0.16, 'triangle', 0.12)
            break
          case 'hit': // baque grave
            tone(c, 200, 0, 0.25, 'sawtooth', 0.1, 70)
            break
          case 'lose': // descendo, tristinho
            tone(c, 440, 0, 0.18, 'square', 0.07)
            tone(c, 330, 0.17, 0.18, 'square', 0.07)
            tone(c, 220, 0.34, 0.32, 'square', 0.07)
            break
          case 'win': // fanfarra
            tone(c, 523, 0, 0.14, 'triangle', 0.13)
            tone(c, 659, 0.13, 0.14, 'triangle', 0.13)
            tone(c, 784, 0.26, 0.14, 'triangle', 0.13)
            tone(c, 1047, 0.39, 0.4, 'triangle', 0.13)
            break
        }
      } catch {
        // sem áudio: segue em silêncio
      }
    },

    setMuted(value) {
      muted = value
    },

    close() {
      try {
        ctx?.close().catch(() => {})
      } catch {
        // ignora
      }
      ctx = null
    },
  }
}
