/**
 * Desenho do cenário, itens, personagens e partículas no canvas.
 * O contexto já chega com a escala do mundo aplicada (altura = WORLD_H).
 */
import { SCENE, SEAL_FLOAT } from '../../config/superMigas'
import { WORLD_H, hugX, type Game, type Item, type Particle } from './game'
import { drawChibi, drawSheet, type Sprites } from './sprites'

const TAU = Math.PI * 2
const wrap = (v: number, m: number) => ((v % m) + m) % m
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function render(ctx: CanvasRenderingContext2D, g: Game, sprites: Sprites): void {
  ctx.save()
  if (g.shake > 0) {
    const amp = 8 * (g.shake / 0.35)
    ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp)
  }

  drawBackground(ctx, g)
  for (const it of g.items) drawItem(ctx, it, g.time, sprites)
  drawActors(ctx, g, sprites)
  for (const p of g.particles) drawParticle(ctx, p)

  ctx.restore()
}

// ---------- Cenário ----------

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath()
  ctx.arc(x, y, 16 * s, 0, TAU)
  ctx.arc(x + 18 * s, y - 8 * s, 20 * s, 0, TAU)
  ctx.arc(x + 40 * s, y, 15 * s, 0, TAU)
  ctx.rect(x, y, 40 * s, 15 * s)
  ctx.fill()
}

function drawHills(
  ctx: CanvasRenderingContext2D, g: Game, base: number, amp: number, freq: number, scroll: number, color: string,
) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(-10, WORLD_H + 10)
  for (let x = -10; x <= g.w + 10; x += 8) {
    ctx.lineTo(x, base + Math.sin((x + scroll) * freq) * amp)
  }
  ctx.lineTo(g.w + 10, WORLD_H + 10)
  ctx.closePath()
  ctx.fill()
}

function drawBackground(ctx: CanvasRenderingContext2D, g: Game) {
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD_H)
  sky.addColorStop(0, '#8fd3ff')
  sky.addColorStop(0.7, '#d4ecff')
  sky.addColorStop(1, '#ffe3f1')
  ctx.fillStyle = sky
  ctx.fillRect(-12, -12, g.w + 24, WORLD_H + 24)

  // Nuvens em camadas, passando devagar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)'
  const clouds = [
    { y: 50, s: 1, v: 12, o: 0 },
    { y: 112, s: 0.7, v: 20, o: 230 },
    { y: 74, s: 0.85, v: 16, o: 420 },
    { y: 160, s: 0.6, v: 26, o: 90 },
  ]
  for (const c of clouds) {
    drawCloud(ctx, wrap(c.o - g.time * c.v, g.w + 240) - 120, c.y, c.s)
  }

  drawHills(ctx, g, WORLD_H * 0.8, 14, 0.012, g.time * 14, '#c4eab5')
  drawHills(ctx, g, WORLD_H * 0.9, 10, 0.02, g.time * 28, '#98d98c')
}

// ---------- Itens ----------

function drawItem(ctx: CanvasRenderingContext2D, it: Item, t: number, sprites: Sprites) {
  if (it.kind === 'seal') {
    drawSealSprite(ctx, it, t, sprites)
    return
  }
  ctx.save()
  ctx.translate(it.x, it.y)
  drawMM(ctx, it, t)
  ctx.restore()
}

/** Lacre animado (giro) com levitação; se as imagens não carregarem, usa o desenho vetorial. */
function drawSealSprite(ctx: CanvasRenderingContext2D, it: Item, t: number, sprites: Sprites) {
  // seed (fase aleatória) deixa cada lacre em um ponto diferente do giro e da levitação
  const bob = Math.sin(t * SEAL_FLOAT.speed + it.seed) * SEAL_FLOAT.amplitude
  const y = it.y + bob

  const status = drawSheet(ctx, sprites.seal, {
    t: t + it.seed,
    x: it.x,
    y,
    anchor: 'center',
  })
  if (status === 'failed') {
    ctx.save()
    ctx.translate(it.x, it.y)
    drawSeal(ctx, it, t)
    ctx.restore()
  }
}

function drawMM(ctx: CanvasRenderingContext2D, it: Item, t: number) {
  const r = it.r
  ctx.rotate(Math.sin(t * 2.5 + it.seed) * 0.3)

  ctx.fillStyle = it.color
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, TAU)
  ctx.fill()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)'
  ctx.stroke()

  // brilhinho
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
  ctx.beginPath()
  ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.28, r * 0.18, -0.6, 0, TAU)
  ctx.fill()

  if (it.kind === 'brown') {
    // Carinha brava: deixa claro que é o obstáculo (não depende só da cor)
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(-4.5, -1, 2.8, 0, TAU)
    ctx.arc(4.5, -1, 2.8, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#1b0d05'
    ctx.beginPath()
    ctx.arc(-4, -0.5, 1.3, 0, TAU)
    ctx.arc(4, -0.5, 1.3, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = '#1b0d05'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-8, -6.5)
    ctx.lineTo(-2.5, -4)
    ctx.moveTo(8, -6.5)
    ctx.lineTo(2.5, -4)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 9, 3.6, Math.PI * 1.15, Math.PI * 1.85)
    ctx.stroke()
  } else {
    // o "m" branquinho do M&M
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
    ctx.font = `bold ${Math.round(r * 1.1)}px Tahoma, Verdana, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('m', 0, 1)
  }
}

function drawSeal(ctx: CanvasRenderingContext2D, it: Item, t: number) {
  const pulse = 1.25 + Math.sin(t * 5 + it.seed) * 0.07
  ctx.scale(pulse, pulse)
  ctx.rotate(Math.sin(t * 2 + it.seed) * 0.4)

  // brilho dourado (destaque): bem visível sobre o céu claro
  ctx.fillStyle = 'rgba(255, 196, 40, 0.75)'
  ctx.beginPath()
  ctx.arc(0, 0, it.r + 4, 0, TAU)
  ctx.fill()
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // argola vazada do lacre (metal claro com contorno escuro para contrastar)
  ctx.fillStyle = '#f4f6f8'
  ctx.strokeStyle = '#4a535c'
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.ellipse(-2, 0, 11, 8.5, 0, 0, TAU)
  ctx.moveTo(4.5, 0)
  ctx.ellipse(-2, 0, 6.5, 4.5, 0, 0, TAU)
  ctx.fill('evenodd')
  ctx.stroke()

  // aba com rebite
  ctx.beginPath()
  ctx.ellipse(10, 0, 5, 3.6, 0, 0, TAU)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#8d96a0'
  ctx.beginPath()
  ctx.arc(10, 0, 1.4, 0, TAU)
  ctx.fill()

  // faíscas piscando
  const twinkle = (Math.sin(t * 8 + it.seed) + 1) / 2
  ctx.strokeStyle = `rgba(255, 200, 40, ${0.4 + twinkle * 0.6})`
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(-9, -15)
  ctx.lineTo(-9, -9)
  ctx.moveTo(-12, -12)
  ctx.lineTo(-6, -12)
  ctx.stroke()
}

// ---------- Personagens ----------

function drawActors(ctx: CanvasRenderingContext2D, g: Game, sprites: Sprites) {
  if (g.phase === 'hug') drawHug(ctx, g, sprites)
  else if (g.phase === 'approach') drawApproach(ctx, g, sprites)
  else drawFlying(ctx, g, sprites)
}

/** Bia voando (tela inicial, partida e derrota). */
function drawFlying(ctx: CanvasRenderingContext2D, g: Game, sprites: Sprites) {
  const p = g.player
  // Pisca enquanto está invulnerável depois de um impacto
  if (p.invuln > 0 && Math.floor(g.time * 12) % 2 === 0) return

  const bob = g.phase === 'idle' ? Math.sin(g.time * 2) * 6 : 0
  const tilt = g.phase === 'lost' ? 0.45 : clamp(p.vy / 900, -0.3, 0.3)
  const y = p.y + bob
  const status = drawSheet(ctx, sprites.bia, { t: g.time, x: p.x, y, anchor: 'center', tilt })
  // Sem imagem (não carregou): chibi vetorial no lugar, no mesmo ponto.
  if (status === 'failed') drawChibi(ctx, 'bia', p.x, y, { t: g.time, pose: 'fly', facing: 1, tilt, scale: 1.6 })
}

/** Fefe espera no canto direito (fade-in) enquanto a Bia voa até ela. */
function drawApproach(ctx: CanvasRenderingContext2D, g: Game, sprites: Sprites) {
  const { x, y } = g.fern
  const alpha = g.fernIn
  const status = drawSheet(ctx, sprites.fefe, { t: g.time, x, y, anchor: 'bottom', alpha, scale: 0.9 + 0.1 * alpha })
  if (status === 'failed') {
    ctx.save()
    ctx.globalAlpha = alpha
    drawChibi(ctx, 'fernanda', x, y - 40, { t: g.time, pose: 'stand', facing: -1, scale: 1.6 })
    ctx.restore()
  }
  drawFlying(ctx, g, sprites)
}

/** Cena final: as duas abraçadas, pulinhos de comemoração. */
function drawHug(ctx: CanvasRenderingContext2D, g: Game, sprites: Sprites) {
  // Pulinhos suaves que nunca descem abaixo do chão (|seno|).
  const jump = Math.abs(Math.sin(g.endT * 6)) * SCENE.jump
  const x = hugX(g)
  const status = drawSheet(ctx, sprites.hug, { t: g.time, x, y: SCENE.feetY - jump, anchor: 'bottom' })
  if (status === 'failed') {
    // Fallback: as duas em vetor, lado a lado, abraçadas.
    drawChibi(ctx, 'bia', x - 20, SCENE.feetY - 40 - jump, { t: g.time, pose: 'hug', facing: 1, tilt: 0.08, scale: 1.6 })
    drawChibi(ctx, 'fernanda', x + 20, SCENE.feetY - 40 - jump, { t: g.time, pose: 'hug', facing: -1, tilt: -0.08, scale: 1.6 })
  }
}

// ---------- Partículas ----------

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save()
  ctx.globalAlpha = clamp((p.life / p.maxLife) * 1.5, 0, 1)
  if (p.kind === 'spark') {
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, TAU)
    ctx.fill()
  } else {
    ctx.font = `bold ${p.size}px Tahoma, Verdana, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (p.kind === 'text') {
      ctx.lineWidth = 4
      ctx.strokeStyle = '#fff'
      ctx.strokeText(p.text, p.x, p.y)
    }
    ctx.fillStyle = p.color
    ctx.fillText(p.text, p.x, p.y)
  }
  ctx.restore()
}
