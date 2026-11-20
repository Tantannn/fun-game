import { CELL } from '@/game/constants'
import type { FallingPiece } from '@/game/types'

export type Rect = { x: number; y: number; w: number; h: number }

export type Contact =
  | { kind: 'none' }
  | { kind: 'crush' }
  | { kind: 'stand'; y: number }
  | { kind: 'side'; dx: number }

/** Feet within this many px of a block top count as standing on it. */
const STAND_TOL = 5
/** Block bottom within this many px into the head counts as a hit from above. */
const CRUSH_TOL = 6

export const pieceRects = (p: FallingPiece): Rect[] =>
  p.cells.map(([dc, dr]) => ({ x: (p.col + dc) * CELL, y: (p.y + dr) * CELL, w: CELL, h: CELL }))

/** Contact with a single cell. Order = priority: feet on top, then head hit, else side. */
const cellContact = (c: Rect, p: Rect): Contact => {
  const ox = Math.min(p.x + p.w, c.x + c.w) - Math.max(p.x, c.x)
  const oy = Math.min(p.y + p.h, c.y + c.h) - Math.max(p.y, c.y)
  if (ox <= 0.01 || oy <= 0.01) return { kind: 'none' }
  const top = c.y + c.h
  if (p.y >= top - STAND_TOL) return { kind: 'stand', y: top }
  if (p.y + p.h <= c.y + CRUSH_TOL) return { kind: 'crush' }
  const pushLeft = c.x - (p.x + p.w)
  const pushRight = c.x + c.w - p.x
  return { kind: 'side', dx: p.x + p.w / 2 < c.x + c.w / 2 ? pushLeft : pushRight }
}

/** World rects are y-up. Only a block coming down on the head hurts. Crush > stand > side. */
export const classifyContact = (cells: Rect[], p: Rect): Contact => {
  const contacts = cells.map((c) => cellContact(c, p))
  if (contacts.some((c) => c.kind === 'crush')) return { kind: 'crush' }
  const stands = contacts.flatMap((c) => (c.kind === 'stand' ? [c.y] : []))
  if (stands.length) return { kind: 'stand', y: Math.max(...stands) }
  const pushes = contacts.flatMap((c) => (c.kind === 'side' ? [c.dx] : []))
  if (pushes.length === 0) return { kind: 'none' }
  // the biggest push in either direction wins, so one shove clears every cell
  const dx = pushes.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a))
  return { kind: 'side', dx }
}
