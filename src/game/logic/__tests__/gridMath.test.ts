import { describe, expect, it } from 'vitest'
import { COLS } from '@/game/constants'
import {
  clearRows,
  columnTop,
  createGrid,
  findFullRows,
  isSolid,
  landingRow,
  lockPiece,
  rectHitsGrid,
  setCell,
} from '../gridMath'

describe('gridMath', () => {
  it('treats walls and bedrock as solid', () => {
    const g = createGrid()
    expect(isSolid(g, -1, 5)).toBe(true)
    expect(isSolid(g, COLS, 5)).toBe(true)
    expect(isSolid(g, 3, -1)).toBe(true)
    expect(isSolid(g, 3, 0)).toBe(false)
  })

  it('lands a piece on the highest column under it', () => {
    const g = createGrid()
    setCell(g, 2, 0, 1)
    setCell(g, 2, 1, 1)
    expect(columnTop(g, 2)).toBe(2)
    // horizontal I over cols 0..3 rests on the column of height 2
    expect(landingRow(g, [[0, 0], [1, 0], [2, 0], [3, 0]], 0)).toBe(2)
    // S piece: its raised cells may hang over the tall column
    expect(landingRow(g, [[0, 0], [1, 0], [1, 1], [2, 1]], 0)).toBe(1)
  })

  it('finds and clears full rows, shifting rows above down', () => {
    const g = createGrid()
    for (let c = 0; c < COLS; c++) setCell(g, c, 0, 1)
    setCell(g, 4, 1, 2)
    expect(findFullRows(g)).toEqual([0])
    clearRows(g, [0])
    expect(g.rows[0][4]).toBe(2)
    expect(findFullRows(g)).toEqual([])
  })

  it('locks piece cells into the grid', () => {
    const g = createGrid()
    lockPiece(g, [[0, 0], [1, 0], [0, 1], [1, 1]], 3, 2, 5)
    expect(g.rows[3][4]).toBe(5)
    expect(columnTop(g, 3)).toBe(4)
  })

  it('detects AABB overlap with cells', () => {
    const g = createGrid()
    setCell(g, 1, 0, 1)
    expect(rectHitsGrid(g, 12, 0, 8, 12)).toBe(true)
    expect(rectHitsGrid(g, 24, 0, 8, 12)).toBe(false)
    expect(rectHitsGrid(g, 24, -1, 8, 12)).toBe(true)
  })
})
