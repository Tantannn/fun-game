import type { Keyboard } from '@/core'
import { CELL, PLAYER } from '@/game/constants'
import { gustTarget, shiftPiece, spinPiece } from '@/game/logic/gust'
import { pieceWidth } from '@/game/logic/pieces'
import type { FallingPiece, GameEvent } from '@/game/types'
import { burst } from './effects'
import type { World } from './world'

const WIND = ['#ffffff', '#e8f4ff', '#fff6c8']

const windTrail = (w: World, piece: FallingPiece, dir: number) => {
  const p = w.player
  const tx = (piece.col + pieceWidth(piece.cells) / 2) * CELL
  const ty = piece.y * CELL
  for (let i = 0; i < 8; i++) {
    const t = i / 8
    const x = p.x + PLAYER.w / 2 + (tx - p.x) * t
    const y = p.y + PLAYER.h + (ty - p.y - PLAYER.h) * t
    w.particles.push({ x, y, vx: dir * 50, vy: 20, life: 0.3, maxLife: 0.3, color: WIND[i % WIND.length], size: 1, gravity: 0 })
  }
  burst(w, tx, ty + CELL, { count: 8, speed: 50, colors: WIND, life: 0.35, gravity: 0 })
}

/** Wing gust (push the nearest falling block sideways) and spin (rotate it). */
export const updateGust = (w: World, kb: Keyboard, emit: (e: GameEvent) => void) => {
  const gust = kb.consumePressed('gust')
  const spin = kb.consumePressed('spin')
  if (!gust && !spin) return
  const piece = gustTarget(w.grid, w.pieces, w.player)
  if (!piece) return emit({ type: 'gustBlocked' })
  const dir = w.player.facing
  const moved = gust ? shiftPiece(w.grid, piece, dir) : spinPiece(w.grid, piece)
  if (!moved) return emit({ type: 'gustBlocked' })
  windTrail(w, piece, gust ? dir : 0)
  emit({ type: 'gust' })
}
