import { describe, expect, it } from 'vitest'
import { CELL, FIXED_DT } from '@/game/constants'
import { gridCollider, makeCollider } from '../collision'
import { createGrid, setCell } from '../gridMath'
import { createPlayer, resolveOverlap, stepPlayer } from '../playerPhysics'

const idle = { left: false, right: false, jumpPressed: false, jumpHeld: false }

describe('playerPhysics', () => {
  it('falls onto bedrock and stands', () => {
    const g = createGrid()
    const p = createPlayer(20, 40)
    for (let i = 0; i < 240; i++) stepPlayer(p, idle, gridCollider(g), FIXED_DT)
    expect(p.y).toBe(0)
    expect(p.onGround).toBe(true)
  })

  it('jumps higher than two cells but lower than three', () => {
    const g = createGrid()
    const p = createPlayer(20, 0)
    stepPlayer(p, idle, gridCollider(g), FIXED_DT)
    stepPlayer(p, { ...idle, jumpPressed: true, jumpHeld: true }, gridCollider(g), FIXED_DT)
    let peak = 0
    for (let i = 0; i < 120; i++) {
      stepPlayer(p, { ...idle, jumpHeld: true }, gridCollider(g), FIXED_DT)
      peak = Math.max(peak, p.y)
    }
    expect(peak).toBeGreaterThan(CELL * 2)
    expect(peak).toBeLessThan(CELL * 3.2)
  })

  it('spends a feather on an air jump', () => {
    const g = createGrid()
    const p = createPlayer(20, 60)
    const before = p.feathers
    for (let i = 0; i < 30; i++) stepPlayer(p, idle, gridCollider(g), FIXED_DT)
    const ev = stepPlayer(p, { ...idle, jumpPressed: true, jumpHeld: true }, gridCollider(g), FIXED_DT)
    expect(ev.jump).toBe('air')
    expect(p.feathers).toBe(before - 1)
  })

  it('stops at walls', () => {
    const g = createGrid()
    const p = createPlayer(4, 0)
    for (let i = 0; i < 120; i++) stepPlayer(p, { ...idle, left: true }, gridCollider(g), FIXED_DT)
    expect(p.x).toBe(0)
  })

  it('climbs a one-wide shaft with wall jumps and no feathers', () => {
    const g = createGrid()
    for (let r = 0; r < 10; r++) {
      setCell(g, 0, r, 1)
      setCell(g, 2, r, 1)
    }
    const p = createPlayer(CELL + 2, 0)
    p.feathers = 0
    let peak = 0
    for (let i = 0; i < 120 * 6; i++) {
      // press jump every ~0.15s; wall jumps bounce between the shaft walls
      const jumpPressed = i % 18 === 0
      stepPlayer(p, { ...idle, jumpPressed, jumpHeld: true }, gridCollider(g), FIXED_DT)
      peak = Math.max(peak, p.y)
    }
    expect(peak).toBeGreaterThan(CELL * 6)
    expect(p.feathers).toBe(0)
  })

  it('cannot walk through a falling block', () => {
    const g = createGrid()
    const piece = { id: 1, cells: [[0, 0], [0, 1]] as [number, number][], color: 1, col: 3, y: 0.5, speed: 5 }
    const p = createPlayer(0, 0)
    for (let i = 0; i < 120; i++) stepPlayer(p, { ...idle, right: true }, makeCollider(g, [piece]), FIXED_DT)
    expect(p.x + 8).toBeLessThanOrEqual(3 * CELL)
  })

  it('lands on a falling block at a fractional height', () => {
    const g = createGrid()
    const piece = { id: 1, cells: [[0, 0], [1, 0]] as [number, number][], color: 1, col: 1, y: 2.5, speed: 5 }
    const p = createPlayer(CELL + 2, 60)
    for (let i = 0; i < 120; i++) stepPlayer(p, idle, makeCollider(g, [piece]), FIXED_DT)
    expect(p.y).toBeCloseTo(3.5 * CELL)
    expect(p.onGround).toBe(true)
  })

  it('pushes the player out of blocks', () => {
    const g = createGrid()
    setCell(g, 1, 0, 1)
    const p = createPlayer(14, 2)
    resolveOverlap(p, gridCollider(g))
    expect(p.y).toBe(CELL)
  })
})
