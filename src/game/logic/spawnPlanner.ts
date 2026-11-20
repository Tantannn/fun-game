import type { Rng } from '@/core'
import { COLS } from '@/game/constants'
import type { Grid, Offset } from '@/game/types'
import { columnTop, isSolid, landingRow } from './gridMath'
import { pieceWidth, rotate } from './pieces'

export type SpawnPlan = {
  cells: readonly Offset[]
  playerCol: number
  aimed: boolean
  isFree: (col: number, width: number) => boolean
}

export type Placement = { col: number; cells: Offset[] }

// Tuned by bot simulation. lines < 0 = the gods avoid finishing rows themselves:
// they build near-full rows and leave the last gap for the player's gust.
const W = { height: 1, holes: 5, lines: -3, aim: 0.35, noise: 1 } as const

/** Empty cells a placement would seal under itself. */
export const holesCreated = (g: Grid, cells: readonly Offset[], col: number, row: number) => {
  const lowest = new Map<number, number>()
  cells.forEach(([dc, dr]) => lowest.set(col + dc, Math.min(lowest.get(col + dc) ?? Infinity, row + dr)))
  let holes = 0
  lowest.forEach((r, c) => (holes += r - columnTop(g, c)))
  return holes
}

/** Rows that would be full after this placement. */
export const linesCompleted = (g: Grid, cells: readonly Offset[], row: number) => {
  const added = new Map<number, number>()
  cells.forEach(([, dr]) => added.set(row + dr, (added.get(row + dr) ?? 0) + 1))
  let lines = 0
  added.forEach((n, r) => {
    let filled = n
    for (let c = 0; c < COLS; c++) if (isSolid(g, c, r)) filled++
    if (filled === COLS) lines++
  })
  return lines
}

/**
 * Picks a rotation + column that keeps the stack low and tidy and finishes rows,
 * so near-complete rows show up for the player to close with a gust.
 */
export const pickPlacement = (g: Grid, plan: SpawnPlan, rng: Rng): Placement | undefined => {
  let best: Placement | undefined
  let bestScore = Infinity
  for (let turn = 0; turn < 4; turn++) {
    const cells = rotate(plan.cells, turn)
    const width = pieceWidth(cells)
    for (let c = 0; c <= COLS - width; c++) {
      if (!plan.isFree(c, width)) continue
      const row = landingRow(g, cells, c)
      const dist = Math.abs(c + width / 2 - (plan.playerCol + 0.5))
      const score =
        row * W.height +
        holesCreated(g, cells, c, row) * W.holes -
        linesCompleted(g, cells, row) * W.lines +
        (plan.aimed ? dist * W.aim : 0) +
        rng() * W.noise
      if (score < bestScore) {
        bestScore = score
        best = { col: c, cells }
      }
    }
  }
  return best
}
