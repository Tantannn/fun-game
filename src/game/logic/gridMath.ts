import { CELL, COLS } from '@/game/constants'
import type { Grid, Offset } from '@/game/types'

export const createGrid = (): Grid => ({ rows: [] })

/** Walls (outside columns) and bedrock (row < 0) are always solid. */
export const isSolid = (g: Grid, c: number, r: number) => {
  if (c < 0 || c >= COLS || r < 0) return true
  return (g.rows[r]?.[c] ?? 0) > 0
}

export const getColor = (g: Grid, c: number, r: number) => g.rows[r]?.[c] ?? 0

export const setCell = (g: Grid, c: number, r: number, v: number) => {
  while (g.rows.length <= r) g.rows.push(new Array<number>(COLS).fill(0))
  g.rows[r][c] = v
}

export const columnTop = (g: Grid, c: number) => {
  for (let r = g.rows.length - 1; r >= 0; r--) if (g.rows[r][c] > 0) return r + 1
  return 0
}

export const stackTop = (g: Grid) => {
  let top = 0
  for (let c = 0; c < COLS; c++) top = Math.max(top, columnTop(g, c))
  return top
}

/** Row where a piece dropped from above everything comes to rest. */
export const landingRow = (g: Grid, cells: readonly Offset[], col: number) =>
  cells.reduce((acc, [dc, dr]) => Math.max(acc, columnTop(g, col + dc) - dr), 0)

export const lockPiece = (g: Grid, cells: readonly Offset[], col: number, row: number, color: number) =>
  cells.forEach(([dc, dr]) => setCell(g, col + dc, row + dr, color))

export const findFullRows = (g: Grid) =>
  g.rows.flatMap((row, i) => (row.every((v) => v > 0) ? [i] : []))

export const clearRows = (g: Grid, rows: number[]) => {
  ;[...rows].sort((a, b) => b - a).forEach((r) => g.rows.splice(r, 1))
}

/** AABB in world pixels (y up, x from the well's left edge). */
export const rectHitsGrid = (g: Grid, x: number, y: number, w: number, h: number) => {
  const c0 = Math.floor(x / CELL)
  const c1 = Math.floor((x + w - 0.001) / CELL)
  const r0 = Math.floor(y / CELL)
  const r1 = Math.floor((y + h - 0.001) / CELL)
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (isSolid(g, c, r)) return true
  return false
}
