import { describe, expect, it } from 'vitest'
import { classifyContact } from '../pieceContact'

const block = { x: 12, y: 24, w: 12, h: 12 } // top at y=36
const player = (x: number, y: number) => ({ x, y, w: 8, h: 12 })

describe('classifyContact', () => {
  it('lets the player stand on top of a falling block', () => {
    expect(classifyContact([block], player(14, 34))).toEqual({ kind: 'stand', y: 36 })
  })

  it('hurts only when the block comes down on the head', () => {
    expect(classifyContact([block], player(14, 14))).toEqual({ kind: 'crush' })
  })

  it('pushes sideways instead of hurting on side contact', () => {
    const c = classifyContact([block], player(6, 26))
    expect(c.kind).toBe('side')
    if (c.kind === 'side') expect(c.dx).toBe(-2)
  })

  it('ignores blocks that are not touching', () => {
    expect(classifyContact([block], player(40, 26))).toEqual({ kind: 'none' })
  })
})
