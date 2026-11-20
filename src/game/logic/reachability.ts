import { COLS } from '@/game/constants'
import type { Grid } from '@/game/types'
import { columnTop } from './gridMath'

/**
 * Highest standing row reachable by walking and plain jumps (no feathers).
 * Uses column tops, so overhangs are ignored — good enough to detect pits.
 */
export const reachableTop = (g: Grid, startCol: number, startRow: number, stepRows: number) => {
  const heightAt = (c: number) => (c === startCol ? startRow : columnTop(g, c))
  const seen = new Set([startCol])
  const queue = [startCol]
  let best = startRow
  while (queue.length) {
    const c = queue.shift() as number
    best = Math.max(best, heightAt(c))
    for (const n of [c - 1, c + 1]) {
      if (n < 0 || n >= COLS || seen.has(n)) continue
      if (heightAt(n) <= heightAt(c) + stepRows) {
        seen.add(n)
        queue.push(n)
      }
    }
  }
  return best
}

/** Feathers needed to climb `gap` rows out of a pit (each air jump ≈ 2 rows). */
export const feathersForGap = (gap: number, stepRows: number, max: number) =>
  Math.min(max, Math.max(1, Math.ceil((gap - stepRows) / 2)))
