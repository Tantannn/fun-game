import { ABYSS, CELL, COLS, MAX_FEATHERS, PLAYER, SCORE, SPAWN, VIEW_H } from '@/game/constants'
import { fallSpeed, lineScore, spawnInterval } from '@/game/logic/difficulty'
import { clearRows, findFullRows, landingRow, lockPiece, stackTop } from '@/game/logic/gridMath'
import { makeCollider } from '@/game/logic/collision'
import { classifyContact, pieceRects } from '@/game/logic/pieceContact'
import { pieceWidth } from '@/game/logic/pieces'
import { pickPlacement } from '@/game/logic/spawnPlanner'
import { resolveOverlap } from '@/game/logic/playerPhysics'
import type { FallingPiece, GameEvent, Grid } from '@/game/types'
import { BLOCK_COLORS } from '@/game/palette'
import { burst, popup } from './effects'
import type { World } from './world'

type Emit = (e: GameEvent) => void

/** A column span is free if no falling piece over it is still within minGapRows of the spawn height. */
const spanIsFree = (w: World, col: number, width: number, spawnY: number) =>
  w.pieces.every((p) => {
    const pw = pieceWidth(p.cells)
    const overlaps = col < p.col + pw && p.col < col + width
    return !overlaps || spawnY - p.y >= SPAWN.minGapRows
  })

/** The stack as it will be once every in-flight piece lands, so plans don't go stale. */
const projectedGrid = (w: World): Grid => {
  const g: Grid = { rows: w.grid.rows.map((r) => [...r]) }
  ;[...w.pieces]
    .sort((a, b) => a.y - b.y)
    .forEach((p) => lockPiece(g, p.cells, p.col, landingRow(g, p.cells, p.col), p.color))
  return g
}

/** Returns false when every column is too crowded; caller retries shortly. */
const spawnPiece = (w: World) => {
  const { cells, color } = w.roll()
  const y = Math.max(Math.ceil((w.camY + VIEW_H) / CELL) + 2, stackTop(w.grid) + 2)
  const placement = pickPlacement(
    projectedGrid(w),
    {
      cells,
      playerCol: Math.floor((w.player.x + PLAYER.w / 2) / CELL),
      // the gods still aim near you, but prefer tidy, row-finishing drops
      aimed: w.rng() < SPAWN.aimedChance,
      isFree: (c, width) => spanIsFree(w, c, width, y),
    },
    w.rng,
  )
  if (!placement) return false
  w.pieces.push({ id: w.nextId++, cells: placement.cells, color, col: placement.col, y, speed: fallSpeed(w.maxRow) })
  return true
}

const shatter = (w: World, piece: FallingPiece) => {
  const colors = BLOCK_COLORS[piece.color]
  piece.cells.forEach(([dc, dr]) =>
    burst(w, (piece.col + dc + 0.5) * CELL, (piece.y + dr + 0.5) * CELL, {
      count: 6,
      speed: 110,
      colors: [colors.base, colors.light, colors.dark],
      size: 2,
    }),
  )
}

const hurtPlayer = (w: World, emit: Emit) => {
  const p = w.player
  p.hearts--
  p.invuln = PLAYER.invuln
  p.vy = Math.min(p.vy, -40)
  w.shake = 6
  w.flash = 0.5
  emit({ type: p.hearts > 0 ? 'hit' : 'death' })
}

/** Block hits the player: it always shatters (never passes through); hurts unless invulnerable. */
const smash = (w: World, piece: FallingPiece, emit: Emit) => {
  shatter(w, piece)
  if (w.player.invuln <= 0) hurtPlayer(w, emit)
  return true
}

/**
 * Falling blocks are solid to player movement, so overlap only happens when a block
 * moves into the player. Returns true when the piece shattered.
 */
const handleContact = (w: World, piece: FallingPiece, emit: Emit) => {
  const p = w.player
  if (p.hearts <= 0) return false
  const contact = classifyContact(pieceRects(piece), { x: p.x, y: p.y, w: PLAYER.w, h: PLAYER.h })
  switch (contact.kind) {
    case 'crush':
      return smash(w, piece, emit)
    case 'stand':
      p.y = contact.y
      p.vy = Math.min(p.vy, 0)
      p.onGround = true
      return false
    case 'side': {
      // a gusted/spun block shoves the player; squeezed against something solid = hit
      const others = makeCollider(w.grid, w.pieces.filter((o) => o !== piece))
      if (others(p.x + contact.dx, p.y, PLAYER.w, PLAYER.h).length) return smash(w, piece, emit)
      p.x += contact.dx
      p.vx = 0
      return false
    }
    case 'none':
      return false
  }
}

const settlePlayer = (w: World) => resolveOverlap(w.player, makeCollider(w.grid, w.pieces))

const handleClears = (w: World, emit: Emit) => {
  const full = findFullRows(w.grid)
  if (full.length === 0) return
  full.forEach((r) => {
    w.clearFlashes.push({ y: r * CELL, t: 0.35 })
    for (let c = 0; c < COLS; c++) {
      const col = BLOCK_COLORS[w.grid.rows[r][c]]
      burst(w, (c + 0.5) * CELL, (r + 0.5) * CELL, { count: 4, speed: 90, colors: [col.light, '#fff7d6'], size: 1 })
    }
  })
  clearRows(w.grid, full)
  settlePlayer(w)
  const gained = lineScore(full.length, SCORE.lines)
  w.score += gained
  w.player.feathers = Math.min(MAX_FEATHERS, w.player.feathers + 1)
  w.abyssY -= ABYSS.pushPerLine * full.length
  w.shake = 3 + full.length
  w.flash = Math.max(w.flash, 0.25)
  popup(w, (COLS * CELL) / 2, (full[0] + 1) * CELL, `+${gained}`)
  emit({ type: 'clear', lines: full.length })
}

const lock = (w: World, piece: FallingPiece, emit: Emit) => {
  lockPiece(w.grid, piece.cells, piece.col, piece.y, piece.color)
  settlePlayer(w)
  w.shake = Math.max(w.shake, 1.5)
  const dust = ['#d9d4e8', '#b7b0cc']
  piece.cells.forEach(([dc, dr]) => {
    if (dr === 0) burst(w, (piece.col + dc + 0.5) * CELL, piece.y * CELL, { count: 3, speed: 40, colors: dust, life: 0.4 })
  })
  emit({ type: 'lock' })
  handleClears(w, emit)
}

/** Moves one piece; returns true once it is gone (shattered on the player or locked). */
const stepPiece = (w: World, piece: FallingPiece, dt: number, emit: Emit) => {
  const target = landingRow(w.grid, piece.cells, piece.col)
  piece.y = Math.max(target, piece.y - piece.speed * dt)
  if (handleContact(w, piece, emit)) return true
  if (piece.y > target) return false
  lock(w, piece, emit)
  return true
}

export const updatePieces = (w: World, dt: number, emit: Emit) => {
  w.spawnTimer -= dt
  if (w.spawnTimer <= 0) w.spawnTimer = spawnPiece(w) ? spawnInterval(w.maxRow) : 0.2
  const done = new Set(w.pieces.filter((piece) => stepPiece(w, piece, dt, emit)).map((p) => p.id))
  if (done.size) w.pieces = w.pieces.filter((p) => !done.has(p.id))
}
