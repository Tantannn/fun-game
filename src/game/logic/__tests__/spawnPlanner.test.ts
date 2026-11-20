import { describe, expect, it } from 'vitest'
import { COLS } from '@/game/constants'
import { createGrid, setCell } from '../gridMath'
import { holesCreated, linesCompleted, pickPlacement } from '../spawnPlanner'

const O = [[0, 0], [1, 0], [0, 1], [1, 1]] as const
const I = [[0, 0], [1, 0], [2, 0], [3, 0]] as const
const noNoise = () => 0
const free = () => true

describe('spawnPlanner', () => {
  it('fills the low side instead of building a tower', () => {
    const g = createGrid()
    for (let c = 0; c < COLS / 2; c++) for (let r = 0; r < 4; r++) setCell(g, c, r, 1)
    const p = pickPlacement(g, { cells: O, playerCol: 1, aimed: true, isFree: free }, noNoise)
    expect(p?.col).toBeGreaterThanOrEqual(COLS / 2)
  })

  it('counts rows a placement would finish', () => {
    const g = createGrid()
    for (let c = 0; c < COLS; c++) if (c < 3 || c > 6) setCell(g, c, 0, 1)
    expect(linesCompleted(g, I, 0)).toBe(1)
    expect(linesCompleted(g, I, 1)).toBe(0)
  })

  it('does not seal holes when a clean spot exists', () => {
    const g = createGrid()
    setCell(g, 0, 0, 1)
    const p = pickPlacement(g, { cells: O, playerCol: 0, aimed: false, isFree: free }, noNoise)
    expect(p && holesCreated(g, p.cells, p.col, 0)).toBe(0)
  })

  it('counts holes sealed under a placement', () => {
    const g = createGrid()
    setCell(g, 0, 0, 1)
    // flat I over cols 0..3 at row 1 seals 3 empty cells in cols 1..3
    expect(holesCreated(g, I, 0, 1)).toBe(3)
  })

  it('returns undefined when every column is blocked', () => {
    const g = createGrid()
    expect(pickPlacement(g, { cells: O, playerCol: 4, aimed: true, isFree: () => false }, noNoise)).toBeUndefined()
  })
})
