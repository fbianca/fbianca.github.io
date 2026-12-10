/**
 * Configuração do mini-jogo "Super Migas".
 * Tudo que costuma ser ajustado fica aqui, no topo, sem precisar mexer na lógica.
 */

/** Pontos necessários para vencer e disparar a cena final. */
export const TARGET_SCORE = 200

/** Vidas no começo de cada partida. */
export const START_LIVES = 3

/** Pontos por item coletado. */
export const MM_POINTS = 10
export const SEAL_POINTS = 20

/** Cores dos M&Ms coloridos: vermelho, azul, verde, amarelo e laranja. NUNCA marrom. */
export const MM_COLORS = ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#fb8c00'] as const

/** O M&M marrom é o obstáculo (fica fora de MM_COLORS de propósito). */
export const BROWN = '#6b3b1c'

/** Mini Bia: posição horizontal fixa e velocidade vertical (px do mundo/s). */
export const PLAYER = { x: 72, speed: 260 } as const

/** Geração de itens. */
export const SPAWN = {
  /** Intervalo (s) entre um item e o próximo, sorteado entre os dois valores. */
  intervalSec: [0.65, 1.0],
  /** Chances relativas: lacre aparece menos que M&M colorido (lacre ≈ 27%). */
  weights: { mm: 0.55, seal: 0.3, brown: 0.25 },
  /** Velocidade dos itens (px/s): começa em speedBase e sobe speedPerPoint por ponto, até speedMax. */
  speedBase: 170,
  speedPerPoint: 0.5,
  speedMax: 290,
} as const

// ---------------------------------------------------------------------------
// Sprites
// ---------------------------------------------------------------------------

/**
 * Pasta dentro de `public/` com as imagens (public/assets/game/).
 * O caminho final passa por asset(), que usa import.meta.env.BASE_URL
 * e por isso funciona no GitHub Pages.
 */
export const SPRITE_DIR = 'assets/game'

export interface Size {
  w: number
  h: number
}

/** Círculo de colisão. */
export interface Circle {
  x: number
  y: number
  r: number
}

export interface SheetConfig {
  /** Frames da animação (nomes dentro de SPRITE_DIR). */
  files: string[]
  /**
   * Como o loop anda pelos frames:
   * 'pingpong' (padrão) = 1,2,3,2,1,2... ; 'cycle' = 1,2,3,1,2,3... (ex.: giro do lacre).
   */
  loop?: 'pingpong' | 'cycle'
  /** Tamanho original do PNG. Só serve para converter a hitbox; a imagem em si é lida do arquivo. */
  native: Size
  /** Caixa (px do mundo) onde a imagem é encaixada com "contain": sem distorcer e sem estourar. */
  box: Size
  /** Quadros por segundo da animação. */
  fps: number
}

export const SPRITES: { bia: SheetConfig; fefe: SheetConfig; hug: SheetConfig; seal: SheetConfig } = {
  /** Super Bia voando para a direita. */
  bia: {
    files: ['superbia-flying1.png', 'superbia-flying2.png', 'superbia-flying3.png'],
    native: { w: 225, h: 191 },
    box: { w: 76, h: 64 },
    fps: 8,
  },
  /** Fefe parada (idle) esperando no lado direito. */
  fefe: {
    files: ['fefe-idle1.png', 'fefe-idle2.png', 'fefe-idle3.png'],
    native: { w: 176, h: 320 },
    box: { w: 56, h: 96 },
    fps: 4,
  },
  /** As duas juntas, abraçadas (cena final). */
  hug: {
    files: ['migas-hugging1.png', 'migas-hugging2.png', 'migas-hugging3.png'],
    native: { w: 247, h: 293 },
    box: { w: 112, h: 132 },
    fps: 6,
  },
  /** Lacre de lata girando (tampinha1 → 5, em loop). */
  seal: {
    files: ['tampinha1.png', 'tampinha2.png', 'tampinha3.png', 'tampinha4.png', 'tampinha5.png'],
    loop: 'cycle',
    native: { w: 232, h: 300 },
    box: { w: 30, h: 39 },
    fps: 9,
  },
}

/** Levitação do lacre: sobe e desce suavemente enquanto anda para a esquerda. */
export const SEAL_FLOAT = {
  /** Quanto sobe/desce (px do mundo). */
  amplitude: 5,
  /** Velocidade da oscilação (rad/s). 3 ≈ um sobe-e-desce a cada ~2 s. */
  speed: 3,
}

/**
 * Hitbox da Super Bia: só o corpo principal (cabeça e tronco).
 * Ficam de fora a capa vermelha, o braço/punho esticado e as pontas transparentes,
 * então os M&Ms marrons só machucam quando realmente encostam nela.
 *
 * Os círculos abaixo estão em PIXELS DO PNG ORIGINAL (origem no canto superior
 * esquerdo de superbia-flying*.png). Se trocar a imagem, ajuste estes números.
 */
const BIA_HIT_SOURCE: Circle[] = [
  { x: 148, y: 62, r: 36 }, // cabeça
  { x: 106, y: 120, r: 26 }, // tronco (só a camisa; a capa fica de fora)
]

/** Só para COLETAR itens bons: o corpo mais o punho esticado à frente. */
const BIA_GRAB_SOURCE: Circle[] = [...BIA_HIT_SOURCE, { x: 196, y: 118, r: 14 }]

const containScale = (native: Size, box: Size) => Math.min(box.w / native.w, box.h / native.h)

/** Converte círculos do PNG original para px do mundo, relativos ao CENTRO do sprite da Bia. */
const toWorld = (circles: Circle[]): readonly Circle[] => {
  const { native, box } = SPRITES.bia
  const k = containScale(native, box)
  return circles.map((c) => ({ x: (c.x - native.w / 2) * k, y: (c.y - native.h / 2) * k, r: c.r * k }))
}

/** Hitbox do M&M marrom: só o corpo. */
export const PLAYER_HIT = toWorld(BIA_HIT_SOURCE)
/** Área de coleta dos itens bons: corpo + punho. */
export const PLAYER_GRAB = toWorld(BIA_GRAB_SOURCE)

/** Cena final (px do mundo). */
export const SCENE = {
  /** Altura do chão onde a Fefe pisa (os pés). */
  feetY: 308,
  /** Distância entre a Fefe e a borda direita da tela. */
  fefeEdgeX: 100,
  /** Onde a Bia para ao chegar: à esquerda (dx) e acima dos pés (dy) da Fefe. */
  biaStop: { dx: 54, dy: 60 },
  /** Deslocamento horizontal do sprite do abraço em relação à posição da Fefe. */
  hugDx: -26,
  /** Altura (px) dos pulinhos de comemoração. */
  jump: 12,
} as const

/** Textos exibidos no jogo. */
export const TEXT = {
  title: 'Super Migas',
  intro: `Colete ${TARGET_SCORE} pontos desviando dos M&Ms marrons!`,
  howTo: `M&Ms coloridos +${MM_POINTS} · Tampinhas +${SEAL_POINTS} · Marrom tira uma vida`,
  controls: 'Setas ↑ ↓ (ou W / S), ou arraste na tela',
  play: 'Jogar',
  restart: 'Reiniciar',
  lostTitle: 'Ops! Tente novamente, nessa você consegue!',
  lostButton: 'Tentar de novo',
  winTitle: 'Mais que amigas, SUPER MIGAS! 💖',
  winButton: 'Jogar novamente',
  paused: 'Pausado — clique na janela para continuar',
} as const
