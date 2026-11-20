import { CELL } from '@/game/constants'
import type { FallingPiece, Grid } from '@/game/types'
import { isSolid } from './gridMath'
import { pieceRects, type Rect } from './pieceContact'

/** Returns every solid rect overlapping the query box (world px, y up). */
export type Collider = (x: number, y: number, w: number, h: number) => Rect[]

const EPS = 0.001

export const overlaps = (a: Rect, x: number, y: number, w: number, h: number) =>
  a.x < x + w - EPS && a.x + a.w > x + EPS && a.y < y + h - EPS && a.y + a.h > y + EPS

export const gridRects = (g: Grid, x: number, y: number, w: number, h: number): Rect[] => {
  const out: Rect[] = []
  const c0 = Math.floor(x / CELL)
  const c1 = Math.floor((x + w - EPS) / CELL)
  const r0 = Math.floor(y / CELL)
  const r1 = Math.floor((y + h - EPS) / CELL)
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) if (isSolid(g, c, r)) out.push({ x: c * CELL, y: r * CELL, w: CELL, h: CELL })
  return out
}

/** Landed blocks, walls and bedrock — plus falling blocks, which are solid too. */
export const makeCollider =
  (g: Grid, pieces: readonly FallingPiece[] = []): Collider =>
  (x, y, w, h) => {
    const out = gridRects(g, x, y, w, h)
    for (const p of pieces) for (const r of pieceRects(p)) if (overlaps(r, x, y, w, h)) out.push(r)
    return out
  }

export const gridCollider = (g: Grid): Collider => makeCollider(g)
