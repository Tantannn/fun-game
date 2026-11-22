import { expect, it } from 'vitest'
import { CELL, FIXED_DT, PLAYER } from '@/game/constants'
import { stepPlaying } from '../playStep'
import { createWorld } from '../world'
import { createBot, seeded } from './testBot'

// Normal movement is <= ~2.3px per step; anything bigger is a push-out teleport.
const MAX_STEP = 4

const MOVES = [
  { upTo: 0.45, action: 'left' as const },
  { upTo: 0.9, action: 'right' as const },
  { upTo: 1, action: null },
]

it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])('never clips into or teleports through blocks (seed %i)', (s) => {
  const rng = seeded(s)
  const kb = createBot(rng, { moves: MOVES, changeChance: 0.02, jumpChance: 0.04, gustChance: 0.01 })
  const w = createWorld(rng)
  for (let i = 0; i < 120 * 120 && w.ending === 'none'; i++) {
    kb.tick()
    w.abyssY = Math.min(w.abyssY, w.player.y - 60) // keep the bot alive longer
    const { x: x0, y: y0 } = w.player
    stepPlaying(w, kb, FIXED_DT, () => {})
    const p = w.player
    expect(Math.abs(p.x - x0)).toBeLessThanOrEqual(MAX_STEP)
    expect(Math.abs(p.y - y0)).toBeLessThanOrEqual(MAX_STEP)
    const inside = w.pieces.some((pc) =>
      pc.cells.some(([dc, dr]) => {
        const x = (pc.col + dc) * CELL
        const y = (pc.y + dr) * CELL
        return x < p.x + PLAYER.w - 0.5 && x + CELL > p.x + 0.5 && y < p.y + PLAYER.h - 0.5 && y + CELL > p.y + 0.5
      }),
    )
    expect(inside).toBe(false)
  }
})
