/**
 * Lógica do jogo, sem nada de React nem de canvas (só estado e regras).
 *
 * O "mundo" tem altura fixa (WORLD_H) e largura variável (`w`), conforme o
 * formato da janela. Assim a dificuldade vertical é a mesma no celular em pé,
 * no desktop e com a janela maximizada.
 */
import {
  BROWN,
  MM_COLORS,
  MM_POINTS,
  PLAYER,
  PLAYER_GRAB,
  PLAYER_HIT,
  SCENE,
  SEAL_POINTS,
  SPAWN,
  START_LIVES,
  TARGET_SCORE,
  type Circle,
} from '../../config/superMigas'

export const WORLD_H = 360

/** Margem (px) para a Bia (sprite de ~64 px de altura) não sair pelas bordas de cima e de baixo. */
const MARGIN = 34

export type Phase = 'idle' | 'playing' | 'approach' | 'hug' | 'lost'
export type ItemKind = 'mm' | 'seal' | 'brown'
export type SfxEvent = 'mm' | 'seal' | 'hit' | 'win' | 'lose'
export type SfxHandler = (event: SfxEvent) => void

export interface Item {
  kind: ItemKind
  x: number
  y: number
  r: number
  color: string
  /** Fase aleatória, só para as animações não ficarem sincronizadas. */
  seed: number
}

export interface Particle {
  kind: 'spark' | 'heart' | 'text'
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
  text: string
  seed: number
}

export interface Game {
  /** Largura do mundo (a altura é WORLD_H). */
  w: number
  phase: Phase
  /** Tempo total de animação (s). */
  time: number
  score: number
  lives: number
  player: { x: number; y: number; vy: number; targetY: number | null; invuln: number }
  /** Teclado / botões táteis. */
  input: { up: boolean; down: boolean }
  items: Item[]
  particles: Particle[]
  spawnIn: number
  /** Tempo restante (s) do tremor de tela. */
  shake: number
  /** Fefe na cena final: x do meio do corpo e y dos pés. */
  fern: { x: number; y: number }
  /** 0 a 1: quanto a Fefe já "apareceu" (fade-in no começo da cena final). */
  fernIn: number
  /** Tempo (s) desde o início do abraço. */
  endT: number
  /** true um instante depois do abraço: é quando a mensagem de vitória aparece. */
  celebrate: boolean
  heartIn: number
}

const TAU = Math.PI * 2
const rand = (min: number, max: number) => min + Math.random() * (max - min)
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function createGame(width: number): Game {
  return {
    w: width,
    phase: 'idle',
    time: 0,
    score: 0,
    lives: START_LIVES,
    player: { x: PLAYER.x, y: WORLD_H / 2, vy: 0, targetY: null, invuln: 0 },
    input: { up: false, down: false },
    items: [],
    particles: [],
    spawnIn: 0.8,
    shake: 0,
    fern: { x: width - SCENE.fefeEdgeX, y: SCENE.feetY },
    fernIn: 0,
    endT: 0,
    celebrate: false,
    heartIn: 0,
  }
}

/** A janela mudou de tamanho. */
export function resizeGame(g: Game, width: number): void {
  g.w = width
}

/** Começa (ou recomeça) uma partida. */
export function startGame(g: Game): void {
  g.phase = 'playing'
  g.score = 0
  g.lives = START_LIVES
  g.player = { x: PLAYER.x, y: WORLD_H / 2, vy: 0, targetY: null, invuln: 0 }
  g.items = []
  g.particles = []
  g.spawnIn = 0.8
  g.shake = 0
  g.endT = 0
  g.fernIn = 0
  g.celebrate = false
  g.heartIn = 0
}

const itemSpeed = (g: Game) =>
  Math.min(SPAWN.speedMax, SPAWN.speedBase + g.score * SPAWN.speedPerPoint)

/** x da Fefe na cena final (nunca tão perto da Bia que não haja espaço para ela voar até lá). */
function fefeX(g: Game) {
  return Math.max(PLAYER.x + 190, g.w - SCENE.fefeEdgeX)
}

/** Algum círculo do jogador toca o item? Os círculos são relativos ao centro do sprite da Bia. */
function touches(circles: readonly Circle[], p: { x: number; y: number }, it: Item) {
  return circles.some((c) => Math.hypot(it.x - (p.x + c.x), it.y - (p.y + c.y)) < it.r + c.r)
}

// ---------- Partículas ----------

function addParticle(g: Game, p: Particle) {
  if (g.particles.length < 220) g.particles.push(p)
}

function burst(g: Game, x: number, y: number, color: string, count: number) {
  for (let i = 0; i < count; i++) {
    const angle = rand(0, TAU)
    const speed = rand(40, 120)
    addParticle(g, {
      kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 30,
      life: 0.6, maxLife: 0.6, color, size: rand(2, 3.6), text: '', seed: 0,
    })
  }
}

function floatText(g: Game, x: number, y: number, text: string, color: string, size: number) {
  addParticle(g, {
    kind: 'text', x, y, vx: 0, vy: -48, life: 0.9, maxLife: 0.9, color, size, text, seed: 0,
  })
}

const HEART_COLORS = ['#ff5fa2', '#ff8fc2', '#ff3d8b', '#ffb3d6']

function heart(g: Game, x: number, y: number) {
  const life = rand(1.8, 2.6)
  addParticle(g, {
    kind: 'heart', x, y, vx: 0, vy: -rand(35, 65), life, maxLife: life,
    color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
    size: rand(14, 26), text: '♥', seed: rand(0, TAU),
  })
}

// ---------- Itens ----------

function spawn(g: Game) {
  const { mm, seal, brown } = SPAWN.weights
  const roll = Math.random() * (mm + seal + brown)
  const kind: ItemKind = roll < mm ? 'mm' : roll < mm + seal ? 'seal' : 'brown'
  const r = kind === 'brown' ? 14 : kind === 'seal' ? 13 : 11
  g.items.push({
    kind,
    x: g.w + r + 10,
    y: rand(r + 18, WORLD_H - r - 18),
    r,
    color:
      kind === 'brown'
        ? BROWN
        : kind === 'seal'
          ? '#d8dee5'
          : MM_COLORS[Math.floor(Math.random() * MM_COLORS.length)],
    seed: rand(0, TAU),
  })
}

function collect(g: Game, it: Item, sfx: SfxHandler) {
  if (it.kind === 'brown') {
    g.lives -= 1
    g.player.invuln = 1.4
    g.shake = 0.35
    floatText(g, g.player.x + 10, g.player.y - 38, '-1 ♥', '#d6243a', 20)
    burst(g, it.x, it.y, BROWN, 8)
    if (g.lives <= 0) {
      g.phase = 'lost'
      sfx('lose')
    } else {
      sfx('hit')
    }
    return
  }

  const points = it.kind === 'seal' ? SEAL_POINTS : MM_POINTS
  g.score += points
  burst(g, it.x, it.y, it.kind === 'seal' ? '#ffd34d' : it.color, it.kind === 'seal' ? 12 : 7)
  floatText(
    g, it.x, it.y - 16, `+${points}`,
    it.kind === 'seal' ? '#e08a00' : '#2f7d32',
    it.kind === 'seal' ? 24 : 18,
  )
  sfx(it.kind)
  if (g.score >= TARGET_SCORE) beginEnding(g, sfx)
}

// ---------- Fases ----------

/** Meta atingida: obstáculos somem e a Fefe aparece esperando no lado direito. */
function beginEnding(g: Game, sfx: SfxHandler) {
  g.score = TARGET_SCORE
  g.phase = 'approach'
  g.items = []
  g.player.targetY = null
  g.player.invuln = 0
  g.fern = { x: fefeX(g), y: SCENE.feetY }
  g.fernIn = 0
  sfx('win')
}

function updatePlaying(g: Game, dt: number, sfx: SfxHandler) {
  const p = g.player

  // Movimento vertical suave: teclado/botões têm prioridade sobre o arrasto.
  let desired = 0
  if (g.input.up !== g.input.down) {
    desired = (g.input.down ? 1 : -1) * PLAYER.speed
  } else if (p.targetY !== null) {
    desired = clamp((p.targetY - p.y) * 7, -PLAYER.speed * 1.5, PLAYER.speed * 1.5)
  }
  p.vy += (desired - p.vy) * Math.min(1, dt * 14)
  p.y = clamp(p.y + p.vy * dt, MARGIN, WORLD_H - MARGIN)
  p.invuln = Math.max(0, p.invuln - dt)

  const speed = itemSpeed(g)
  g.spawnIn -= dt
  if (g.spawnIn <= 0) {
    spawn(g)
    // intervalo proporcional à velocidade: o espaçamento entre itens fica constante
    g.spawnIn = rand(SPAWN.intervalSec[0], SPAWN.intervalSec[1]) * (SPAWN.speedBase / speed)
  }

  for (let i = g.items.length - 1; i >= 0; i--) {
    const it = g.items[i]
    it.x -= speed * dt
    if (it.x < -it.r - 20) {
      g.items.splice(i, 1)
      continue
    }
    // Depois de levar um impacto, a Bia fica invulnerável por um instante.
    if (it.kind === 'brown' && p.invuln > 0) continue
    // Marrom só machuca no corpo (PLAYER_HIT); itens bons também são pegos com a mão (PLAYER_GRAB).
    if (touches(it.kind === 'brown' ? PLAYER_HIT : PLAYER_GRAB, p, it)) {
      g.items.splice(i, 1)
      collect(g, it, sfx)
      if (g.phase !== 'playing') break
    }
  }
}

/** x do sprite do abraço (as duas juntas), que substitui a Bia e a Fefe. */
export const hugX = (g: Game) => g.fern.x + SCENE.hugDx

function updateApproach(g: Game, dt: number) {
  const p = g.player
  g.fern.x = fefeX(g)
  g.fern.y = SCENE.feetY
  g.fernIn = Math.min(1, g.fernIn + dt / 0.5)

  // A Bia voa suavemente até parar ao lado da Fefe.
  const tx = g.fern.x - SCENE.biaStop.dx
  const ty = SCENE.feetY - SCENE.biaStop.dy
  const k = Math.min(1, dt * 2.2)
  p.vy = (ty - p.y) * 2.2
  p.x += (tx - p.x) * k
  p.y += (ty - p.y) * k

  if (g.fernIn >= 1 && Math.hypot(tx - p.x, ty - p.y) < 4) {
    g.phase = 'hug'
    g.endT = 0
    g.heartIn = 0
    p.vy = 0
    // Explosãozinha de corações no momento do abraço.
    for (let i = 0; i < 10; i++) heart(g, hugX(g) + rand(-30, 30), SCENE.feetY - 140 + rand(-10, 10))
  }
}

function updateHug(g: Game, dt: number) {
  g.fern.x = fefeX(g)
  g.fern.y = SCENE.feetY

  g.endT += dt
  g.celebrate = g.endT > 1.3

  // Corações rosas sobem continuamente acima das duas.
  g.heartIn -= dt
  if (g.heartIn <= 0) {
    heart(g, hugX(g) + rand(-32, 32), SCENE.feetY - 140 + rand(-8, 8))
    g.heartIn = 0.12
  }
}

function updateParticles(g: Game, dt: number) {
  for (let i = g.particles.length - 1; i >= 0; i--) {
    const p = g.particles[i]
    p.life -= dt
    if (p.life <= 0) {
      g.particles.splice(i, 1)
      continue
    }
    const sway = p.kind === 'heart' ? Math.sin(g.time * 3 + p.seed) * 16 : 0
    p.x += (p.vx + sway) * dt
    p.y += p.vy * dt
    if (p.kind === 'spark') p.vy += 180 * dt
  }
}

/** Avança o jogo `dt` segundos. `sfx` é chamado nos eventos que têm som. */
export function updateGame(g: Game, dt: number, sfx: SfxHandler): void {
  g.time += dt
  g.shake = Math.max(0, g.shake - dt)

  if (g.phase === 'playing') updatePlaying(g, dt, sfx)
  else if (g.phase === 'approach') updateApproach(g, dt)
  else if (g.phase === 'hug') updateHug(g, dt)

  updateParticles(g, dt)
}
