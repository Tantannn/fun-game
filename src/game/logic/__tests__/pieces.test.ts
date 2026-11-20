import { describe, expect, it } from 'vitest'
import { createPieceBag, pieceWidth, rotate } from '../pieces'

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

describe('pieces', () => {
  it('rotates and normalizes to non-negative offsets', () => {
    const vertical = rotate([[0, 0], [1, 0], [2, 0], [3, 0]], 1)
    expect(pieceWidth(vertical)).toBe(1)
    expect(Math.min(...vertical.map(([, r]) => r))).toBe(0)
    expect(rotate(vertical, 3)).toHaveLength(4)
  })

  it('deals every color once per bag of 7', () => {
    const roll = createPieceBag(seeded(42))
    const colors = Array.from({ length: 7 }, () => roll().color).sort()
    expect(colors).toEqual([1, 2, 3, 4, 5, 6, 7])
  })
})
