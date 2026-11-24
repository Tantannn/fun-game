import { CELL, COLS, PLAYER, VIEW_H, VIEW_W, WELL_W, WELL_X } from '@/game/constants'
import type { World } from '@/game/engine/world'
import { landingRow } from '@/game/logic/gridMath'
import { gustTarget } from '@/game/logic/gust'
import { pieceWidth } from '@/game/logic/pieces'
import type { FallingPiece } from '@/game/types'
import { BLOCK_COLORS, COLORS } from '@/game/palette'
import { drawPixelText, textWidth } from './pixelFont'
import { ANGEL_FRAMES } from './spriteData'
import { blockTile, spriteCanvas } from './sprites'

/** World y (up) → screen y (down) of the top edge of something `h` tall. */
const toScreen = (y: number, h: number, cam: number) => Math.round(VIEW_H - (y + h - cam))

const drawGrid = (ctx: CanvasRenderingContext2D, w: World, cam: number) => {
  const r0 = Math.max(0, Math.floor(cam / CELL) - 1)
  const r1 = Math.min(w.grid.rows.length - 1, Math.ceil((cam + VIEW_H) / CELL))
  for (let r = r0; r <= r1; r++) {
    const row = w.grid.rows[r]
    for (let c = 0; c < COLS; c++) {
      if (row[c] > 0) ctx.drawImage(blockTile(row[c]), WELL_X + c * CELL, toScreen(r * CELL, CELL, cam))
    }
  }
  w.clearFlashes.forEach((f) => {
    ctx.fillStyle = `rgba(255,250,220,${f.t / 0.35})`
    ctx.fillRect(WELL_X, toScreen(f.y, CELL, cam) - 2, WELL_W, CELL + 4)
  })
}

const drawPieces = (ctx: CanvasRenderingContext2D, w: World, cam: number, time: number) => {
  const target = w.ending === 'none' ? gustTarget(w.grid, w.pieces, w.player) : undefined
  w.pieces.forEach((p) => {
    const landing = landingRow(w.grid, p.cells, p.col)
    const glow = BLOCK_COLORS[p.color].glow
    const flicker = 0.1 + Math.sin(time * 20 + p.id) * 0.04
    // light shaft from the heavens down to the landing spot
    ctx.fillStyle = `rgba(255,246,200,${flicker})`
    p.cells.forEach(([dc, dr]) => {
      const top = toScreen((p.y + dr) * CELL, CELL, cam)
      const bottom = toScreen((landing + dr) * CELL, 0, cam)
      if (bottom > top) ctx.fillRect(WELL_X + (p.col + dc) * CELL + 2, top, CELL - 4, bottom - top)
    })
    ctx.fillStyle = 'rgba(255,255,255,0.45)'
    p.cells.forEach(([dc, dr]) => {
      const x = WELL_X + (p.col + dc) * CELL
      const y = toScreen((landing + dr) * CELL, CELL, cam)
      for (let i = 0; i < CELL; i += 3) {
        ctx.fillRect(x + i, y, 1, 1)
        ctx.fillRect(x + i, y + CELL - 1, 1, 1)
        ctx.fillRect(x, y + i, 1, 1)
        ctx.fillRect(x + CELL - 1, y + i, 1, 1)
      }
    })
    const targeted = p === target
    const pad = targeted ? 2 : 1
    ctx.fillStyle = targeted ? (Math.floor(time * 8) % 2 ? COLORS.gold : COLORS.white) : glow
    p.cells.forEach(([dc, dr]) =>
      ctx.fillRect(
        WELL_X + (p.col + dc) * CELL - pad,
        toScreen((p.y + dr) * CELL, CELL, cam) - pad,
        CELL + pad * 2,
        CELL + pad * 2,
      ),
    )
    p.cells.forEach(([dc, dr]) =>
      ctx.drawImage(blockTile(p.color), WELL_X + (p.col + dc) * CELL, toScreen((p.y + dr) * CELL, CELL, cam)),
    )
    if (targeted) drawGustArrow(ctx, p, w.player.facing, cam, time)
  })
}

/** Small pixel arrow showing which way a gust would push the targeted block. */
const drawGustArrow = (ctx: CanvasRenderingContext2D, p: FallingPiece, dir: 1 | -1, cam: number, time: number) => {
  const width = pieceWidth(p.cells)
  const bob = Math.floor(time * 6) % 2
  const x = WELL_X + (dir === 1 ? (p.col + width) * CELL + 3 + bob : p.col * CELL - 4 - bob)
  const y = toScreen(p.y * CELL, CELL, cam) + CELL / 2
  ctx.fillStyle = COLORS.gold
  for (let i = 0; i < 3; i++) ctx.fillRect(x + (dir === 1 ? i : -i), y - 2 + i, 1, 5 - i * 2)
}

const pickFrame = (w: World) => {
  const p = w.player
  if (!p.onGround) return p.vy > 0 ? ANGEL_FRAMES.jump : ANGEL_FRAMES.fall
  if (Math.abs(p.vx) > 10) return Math.floor(p.anim * 10) % 2 ? ANGEL_FRAMES.runA : ANGEL_FRAMES.runB
  return Math.floor(p.anim * 2.5) % 2 ? ANGEL_FRAMES.idleA : ANGEL_FRAMES.idleB
}

const drawPlayer = (ctx: CanvasRenderingContext2D, w: World, cam: number) => {
  const p = w.player
  if (w.ending === 'death') return
  if (p.invuln > 0 && Math.floor(p.invuln * 12) % 2 === 0) return
  const frame = pickFrame(w)
  const key = Object.entries(ANGEL_FRAMES).find(([, f]) => f === frame)?.[0] ?? 'idleA'
  const sprite = spriteCanvas(`angel-${key}`, frame)
  const x = WELL_X + Math.round(p.x + PLAYER.w / 2)
  const y = toScreen(p.y, sprite.height, cam) + 1
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(p.wallDir !== 0 ? -p.wallDir : p.facing, 1)
  ctx.drawImage(sprite, -sprite.width / 2, 0)
  ctx.restore()
}

const drawAbyss = (ctx: CanvasRenderingContext2D, w: World, cam: number, time: number) => {
  const surface = toScreen(w.abyssY, 0, cam)
  if (surface > VIEW_H + 4) return
  for (let x = 0; x < VIEW_W; x++) {
    const wave = Math.round(Math.sin(x * 0.15 + time * 3) * 1.5 + Math.sin(x * 0.06 - time * 1.7) * 2)
    const top = surface + wave
    ctx.fillStyle = COLORS.abyssTop
    ctx.fillRect(x, top, 1, 2)
    ctx.fillStyle = COLORS.abyss
    ctx.fillRect(x, top + 2, 1, 10)
    ctx.fillStyle = COLORS.abyssDeep
    ctx.fillRect(x, top + 12, 1, VIEW_H)
  }
  for (let i = 0; i < 6; i++) {
    const blink = Math.sin(time * 1.3 + i * 2.1) > -0.6
    if (!blink) continue
    const ex = (i * 37 + 14) % (VIEW_W - 8)
    const ey = surface + 20 + ((i * 23) % 40)
    if (ey > VIEW_H) continue
    ctx.fillStyle = COLORS.abyssEye
    ctx.fillRect(ex, ey, 2, 1)
    ctx.fillRect(ex + 5, ey, 2, 1)
  }
  ctx.fillStyle = COLORS.abyssTop
  for (let i = 0; i < 10; i++) {
    const bx = (i * 53 + Math.floor(time * 7) * 3) % VIEW_W
    const by = surface + 4 + ((i * 17 - Math.floor(time * 20)) % 30 + 30) % 30
    ctx.fillRect(bx, by, 1, 1)
  }
}

const drawParticles = (ctx: CanvasRenderingContext2D, w: World, cam: number) => {
  w.particles.forEach((p) => {
    ctx.globalAlpha = Math.min(1, (p.life / p.maxLife) * 1.5)
    ctx.fillStyle = p.color
    ctx.fillRect(WELL_X + Math.round(p.x), toScreen(p.y, p.size, cam), p.size, p.size)
  })
  ctx.globalAlpha = 1
  w.popups.forEach((p) => {
    const x = WELL_X + Math.round(p.x - textWidth(p.text) / 2)
    drawPixelText(ctx, p.text, x, toScreen(p.y, 5, cam), COLORS.gold, COLORS.textShadow)
  })
}

export const drawWorld = (ctx: CanvasRenderingContext2D, w: World, cam: number, time: number) => {
  drawGrid(ctx, w, cam)
  drawPieces(ctx, w, cam, time)
  drawPlayer(ctx, w, cam)
  drawAbyss(ctx, w, cam, time)
  drawParticles(ctx, w, cam)
}
