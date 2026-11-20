import { describe, expect, it } from 'vitest'
import { COLS } from '@/game/constants'
import { createGrid, setCell } from '../gridMath'
import { feathersForGap, reachableTop } from '../reachability'

const fillColumn = (g: ReturnType<typeof createGrid>, c: number, h: number) => {
  for (let r = 0; r < h; r++) setCell(g, c, r, 1)
}

describe('reachability', () => {
  it('walks up a staircase', () => {
    const g = createGrid()
    for (let c = 1; c < 5; c++) fillColumn(g, c, c * 2)
    expect(reachableTop(g, 0, 0, 2)).toBe(8)
  })

  it('is blocked by a wall taller than one jump', () => {
    const g = createGrid()
    fillColumn(g, 1, 5)
    for (let c = 2; c < COLS; c++) fillColumn(g, c, 5)
    expect(reachableTop(g, 0, 0, 2)).toBe(0)
  })

  it('asks for enough feathers, capped', () => {
    expect(feathersForGap(3, 2, 3)).toBe(1)
    expect(feathersForGap(6, 2, 3)).toBe(2)
    expect(feathersForGap(20, 2, 3)).toBe(3)
  })
})
