import type { Keyboard } from '@/core'
import { ABYSS, CELL, GOAL_ROWS, PLAYER, SCORE, VIEW_H } from '@/game/constants'
import { makeCollider } from '@/game/logic/collision'
import { abyssSpeed } from '@/game/logic/difficulty'
import { stepPlayer } from '@/game/logic/playerPhysics'
import type { GameEvent, JumpKind } from '@/game/types'
import { burst, popup, updateEffects } from './effects'
import { updateGust } from './gustSystem'
import { updatePieces } from './pieceSystem'
import { updateRescue } from './rescueSystem'
import type { World } from './world'

type Emit = (e: GameEvent) => void

const DEATH_TIME = 1.4
const WIN_TIME = 2.6
const MILESTONE = 20
const FEATHER_COLORS = ['#ffffff', '#e8eaff', '#fff2b0']

const startDeath = (w: World, emit: Emit) => {
  if (w.ending !== 'none') return
  w.ending = 'death'
  w.endTimer = DEATH_TIME
  w.shake = 8
  const p = w.player
  burst(w, p.x + PLAYER.w / 2, p.y + PLAYER.h / 2, { count: 40, speed: 120, colors: FEATHER_COLORS, life: 1.2, gravity: 60, size: 2 })
  if (p.hearts > 0) emit({ type: 'death' })
  p.hearts = 0
}

const startWin = (w: World, emit: Emit) => {
  w.ending = 'win'
  w.endTimer = WIN_TIME
  w.score += SCORE.goalBonus
  w.pieces = []
  emit({ type: 'victory' })
}

const updateCamera = (w: World, dt: number) => {
  const target = w.player.y + PLAYER.h / 2 - VIEW_H * 0.4
  w.camY += (target - w.camY) * Math.min(1, 5 * dt)
  w.camY = Math.max(w.camY, -CELL * 2)
}

const trackHeight = (w: World, emit: Emit) => {
  const row = Math.floor(w.player.y / CELL)
  if (row <= w.maxRow) return
  w.score += (row - w.maxRow) * SCORE.perRow
  for (let r = w.maxRow + 1; r <= row; r++) {
    if (r % MILESTONE === 0 && r < GOAL_ROWS) {
      popup(w, w.player.x, w.player.y + 24, `${r}m`)
      emit({ type: 'milestone' })
    }
  }
  w.maxRow = row
  if (w.maxRow >= GOAL_ROWS) startWin(w, emit)
}

/** Returns true once the ending animation is over. */
const stepEnding = (w: World, dt: number) => {
  w.endTimer -= dt
  if (w.ending === 'win') {
    w.player.y += 50 * dt
    w.flash = Math.min(1, w.flash + dt * 0.5)
    if (w.rng() < 0.5) burst(w, w.player.x + 4, w.player.y, { count: 1, speed: 30, colors: FEATHER_COLORS, gravity: -20 })
    updateCamera(w, dt)
  }
  updateEffects(w, dt)
  return w.endTimer <= 0
}

/** Sound + particles per jump kind. */
const JUMP_FX: Record<JumpKind, (w: World, emit: Emit) => void> = {
  ground: (_w, emit) => emit({ type: 'jump' }),
  wall: (w, emit) => {
    emit({ type: 'jump' })
    const p = w.player
    const side = p.vx > 0 ? p.x : p.x + PLAYER.w
    burst(w, side, p.y + PLAYER.h / 2, { count: 5, speed: 40, colors: ['#d9d4e8', '#ffffff'], life: 0.3 })
  },
  air: (w, emit) => {
    emit({ type: 'airJump' })
    const p = w.player
    burst(w, p.x + PLAYER.w / 2, p.y, { count: 10, speed: 60, colors: FEATHER_COLORS, life: 0.7, gravity: 40 })
  },
}

export const stepPlaying =(w: World, kb: Keyboard, dt: number, emit: Emit): boolean => {
  w.time += dt
  if (w.ending !== 'none') return stepEnding(w, dt)
  const p = w.player
  const ev = stepPlayer(
    p,
    { left: kb.isDown('left'), right: kb.isDown('right'), jumpPressed: kb.consumePressed('jump'), jumpHeld: kb.isDown('jump') },
    makeCollider(w.grid, w.pieces),
    dt,
  )
  if (ev.jump) JUMP_FX[ev.jump](w, emit)
  if (p.wallDir !== 0 && p.vy < 0 && w.rng() < 0.15) {
    const side = p.wallDir === 1 ? p.x + PLAYER.w : p.x
    burst(w, side, p.y + PLAYER.h, { count: 1, speed: 10, colors: ['#d9d4e8'], life: 0.25, gravity: 0 })
  }
  if (ev.landed) {
    emit({ type: 'land' })
    burst(w, p.x + PLAYER.w / 2, p.y, { count: 4, speed: 30, colors: ['#d9d4e8'], life: 0.3 })
  }

  updateGust(w, kb, emit)
  updatePieces(w, dt, emit)
  if (p.hearts <= 0) startDeath(w, emit)
  updateRescue(w, dt, emit)

  if (w.time > ABYSS.delay) w.abyssY += abyssSpeed(w.maxRow) * dt
  w.abyssY = Math.max(w.abyssY, p.y - ABYSS.maxGap)
  if (p.y < w.abyssY - 2) startDeath(w, emit)

  if (w.ending === 'none') trackHeight(w, emit)
  updateCamera(w, dt)
  updateEffects(w, dt)
  return false
}
