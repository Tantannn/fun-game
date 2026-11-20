import { describe, expect, it } from 'vitest'
import { COLS } from '@/game/constants'
import type { FallingPiece } from '@/game/types'
import { createGrid, setCell } from '../gridMath'
import { gustTarget, shiftPiece, spinPiece } from '../gust'
import { createPlayer } from '../playerPhysics'

const piece = (col: number, y: number, id = 1): FallingPiece => ({
  id,
  cells: [[0, 0], [1, 0], [2, 0], [3, 0]],
  color: 1,
  col,
  y,
  speed: 5,
})

describe('gust', () => {
  it('targets the piece that lands soonest, not the one straight overhead', () => {
    const g = createGrid()
    const p = createPlayer(12, 0) // column 1
    const overheadHigh = piece(0, 15, 1)
    const besideLow = piece(3, 3, 2) // 2 columns away, about to land
    expect(gustTarget(g, [overheadHigh, besideLow], p)).toBe(besideLow)
  })

  it('accounts for the stack: a piece above a tall column lands sooner', () => {
    const g = createGrid()
    for (let r = 0; r < 6; r++) for (let c = 4; c < 8; c++) setCell(g, c, r, 1)
    const p = createPlayer(5 * 12, 6 * 12)
    const overStack = piece(4, 9, 1) // lands at row 6 → 3 rows to go
    const overFloor = piece(0, 5, 2) // lands at row 0 → 5 rows to go
    expect(gustTarget(g, [overFloor, overStack], p)).toBe(overStack)
  })

  it('ignores pieces out of reach', () => {
    const g = createGrid()
    const p = createPlayer(0, 0) // column 0
    expect(gustTarget(g, [piece(4, 2)], p)).toBeUndefined() // nearest edge 4 columns away
    expect(gustTarget(g, [piece(3, 2)], p)).toBeDefined() // exactly GUST_REACH away
  })

  it('shifts within the walls only', () => {
    const g = createGrid()
    const pc = piece(COLS - 4, 5)
    expect(shiftPiece(g, pc, 1)).toBe(false)
    expect(shiftPiece(g, pc, -1)).toBe(true)
    expect(pc.col).toBe(COLS - 5)
  })

  it('will not shift into stacked blocks', () => {
    const g = createGrid()
    setCell(g, 4, 2, 1)
    const pc = piece(0, 2)
    expect(shiftPiece(g, pc, 1)).toBe(false)
  })

  it('spins with a wall kick at the edge', () => {
    const g = createGrid()
    const pc: FallingPiece = { ...piece(COLS - 1, 5), cells: [[0, 0], [0, 1], [0, 2], [0, 3]] }
    expect(spinPiece(g, pc)).toBe(true)
    expect(pc.col + 4).toBeLessThanOrEqual(COLS)
  })
})
