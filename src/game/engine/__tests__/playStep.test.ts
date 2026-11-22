import { describe, expect, it } from 'vitest'
import { FIXED_DT, PLAYER } from '@/game/constants'
import { rectHitsGrid } from '@/game/logic/gridMath'
import type { GameEvent } from '@/game/types'
import { stepPlaying } from '../playStep'
import { createWorld } from '../world'
import { createBot, seeded } from './testBot'

/** Bot that wanders and jumps often; good enough to exercise every system. */
const MOVES = [
  { upTo: 0.4, action: 'left' as const },
  { upTo: 0.8, action: 'right' as const },
  { upTo: 1, action: null },
]

describe('playStep simulation', () => {
  it.each([1, 2, 3, 4, 5])('runs a full game (seed %i) without breaking invariants', (seed) => {
    const rng = seeded(seed)
    const w = createWorld(rng)
    const kb = createBot(rng, { moves: MOVES, changeChance: 0.02, jumpChance: 0.03 })
    const events: GameEvent['type'][] = []
    let ended = false
    for (let i = 0; i < 120 * 600 && !ended; i++) {
      kb.tick()
      ended = stepPlaying(w, kb, FIXED_DT, (e) => events.push(e.type))
      expect(Number.isFinite(w.player.x) && Number.isFinite(w.player.y)).toBe(true)
      if (w.ending === 'none') expect(rectHitsGrid(w.grid, w.player.x, w.player.y, PLAYER.w, PLAYER.h)).toBe(false)
    }
    expect(ended).toBe(true)
    expect(events.some((e) => e === 'lock' || e === 'hit')).toBe(true)
    expect(events.some((e) => e === 'death' || e === 'victory')).toBe(true)
  })
})
