import { CELL, COLS, PLAYER } from '@/game/constants'
import type { FallingPiece, Grid, Offset, Player } from '@/game/types'
import { isSolid, landingRow } from './gridMath'
import { pieceWidth, rotate } from './pieces'

/** How many columns sideways (from the piece's nearest edge) the gust reaches. */
export const GUST_REACH = 3

/** Columns between the player's column and the piece's span (0 = directly above/below). */
const columnsAway = (piece: FallingPiece, playerCol: number) => {
  const left = piece.col
  const right = piece.col + pieceWidth(piece.cells) - 1
  return Math.max(0, left - playerCol, playerCol - right)
}

/** Seconds until the piece locks, given the current stack. */
export const timeToLand = (g: Grid, piece: FallingPiece) =>
  (piece.y - landingRow(g, piece.cells, piece.col)) / piece.speed

/**
 * The piece the wing gust affects: within reach, the one that lands soonest —
 * that's the block about to decide your row, so it's the urgent one.
 */
export const gustTarget = (g: Grid, pieces: readonly FallingPiece[], p: Player) => {
  const playerCol = Math.floor((p.x + PLAYER.w / 2) / CELL)
  const inReach = pieces.filter((piece) => columnsAway(piece, playerCol) <= GUST_REACH)
  if (inReach.length === 0) return undefined
  return inReach.reduce((a, b) => (timeToLand(g, b) < timeToLand(g, a) ? b : a))
}

export const canPlace = (g: Grid, cells: readonly Offset[], col: number, y: number) =>
  cells.every(([dc, dr]) => {
    const c = col + dc
    return c >= 0 && c < COLS && !isSolid(g, c, Math.floor(y + dr)) && !isSolid(g, c, Math.ceil(y + dr))
  })

export const shiftPiece = (g: Grid, piece: FallingPiece, dir: -1 | 1) => {
  if (!canPlace(g, piece.cells, piece.col + dir, piece.y)) return false
  piece.col += dir
  return true
}

const KICKS = [0, -1, 1, -2, 2]

export const spinPiece = (g: Grid, piece: FallingPiece) => {
  const cells = rotate(piece.cells, 1)
  const base = Math.max(0, Math.min(piece.col, COLS - pieceWidth(cells)))
  const kick = KICKS.find((k) => canPlace(g, cells, base + k, piece.y))
  if (kick === undefined) return false
  piece.cells = cells
  piece.col = base + kick
  return true
}
