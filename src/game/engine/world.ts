import type { Rng } from '@/core'
import { ABYSS, CELL, COLS, PLAYER, SPAWN } from '@/game/constants'
import { createGrid, setCell } from '@/game/logic/gridMath'
import { createPieceBag, type RolledPiece } from '@/game/logic/pieces'
import { createPlayer } from '@/game/logic/playerPhysics'
import type { FallingPiece, Grid, Particle, Player, Popup } from '@/game/types'

export type ClearFlash = { y: number; t: number }

export type World = {
  rng: Rng
  roll: () => RolledPiece
  grid: Grid
  player: Player
  pieces: FallingPiece[]
  particles: Particle[]
  popups: Popup[]
  clearFlashes: ClearFlash[]
  abyssY: number
  camY: number
  time: number
  spawnTimer: number
  nextId: number
  score: number
  maxRow: number
  shake: number
  flash: number
  endTimer: number
  ending: 'none' | 'death' | 'win'
  rescueCheck: number
  rescueCooldown: number
  stuckTime: number
}

/** A few rubble blocks at the bottom so the first jumps have something to use. */
const seedGrid = (g: Grid, rng: Rng) => {
  for (let c = 0; c < COLS; c++) if (rng() < 0.45) setCell(g, c, 0, 1 + Math.floor(rng() * 7))
  setCell(g, Math.floor(COLS / 2), 0, 0)
  setCell(g, Math.floor(COLS / 2) - 1, 0, 0)
}

export const createWorld = (rng: Rng = Math.random): World => {
  const grid = createGrid()
  seedGrid(grid, rng)
  return {
    rng,
    roll: createPieceBag(rng),
    grid,
    player: createPlayer((COLS / 2) * CELL - PLAYER.w / 2, 0),
    pieces: [],
    particles: [],
    popups: [],
    clearFlashes: [],
    abyssY: ABYSS.startY,
    camY: -CELL * 2,
    time: 0,
    spawnTimer: SPAWN.firstDelay,
    nextId: 1,
    score: 0,
    maxRow: 0,
    shake: 0,
    flash: 0,
    endTimer: 0,
    ending: 'none',
    rescueCheck: 0,
    rescueCooldown: 0,
    stuckTime: 0,
  }
}
