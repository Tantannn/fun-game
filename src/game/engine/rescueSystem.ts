import { CELL, MAX_FEATHERS, PLAYER, RESCUE, VIEW_H } from '@/game/constants'
import { stackTop } from '@/game/logic/gridMath'
import { feathersForGap, reachableTop } from '@/game/logic/reachability'
import type { GameEvent } from '@/game/types'
import { popup } from './effects'
import type { World } from './world'

const FEATHER_COLORS = ['#ffffff', '#e8eaff', '#fff2b0']

const featherRain = (w: World) => {
  const p = w.player
  for (let i = 0; i < 24; i++) {
    const life = 0.9 + w.rng() * 0.6
    w.particles.push({
      x: p.x + PLAYER.w / 2 + (w.rng() - 0.5) * 40,
      y: p.y + VIEW_H * 0.35 + w.rng() * 30,
      vx: (w.rng() - 0.5) * 20,
      vy: -60 - w.rng() * 40,
      life,
      maxLife: life,
      color: FEATHER_COLORS[i % FEATHER_COLORS.length],
      size: 2,
      gravity: 0,
    })
  }
}

/** If the player is boxed in a pit with no feathers, heaven drops enough feathers to climb out. */
export const updateRescue = (w: World, dt: number, emit: (e: GameEvent) => void) => {
  const p = w.player
  w.rescueCooldown = Math.max(0, w.rescueCooldown - dt)
  if (p.feathers > 0 || !p.onGround || w.rescueCooldown > 0) {
    w.stuckTime = 0
    return
  }
  w.rescueCheck -= dt
  if (w.rescueCheck > 0) return
  w.rescueCheck = RESCUE.checkEvery
  const col = Math.floor((p.x + PLAYER.w / 2) / CELL)
  const row = Math.round(p.y / CELL)
  const gap = stackTop(w.grid) - reachableTop(w.grid, col, row, RESCUE.stepRows)
  w.stuckTime = gap >= RESCUE.stuckGap ? w.stuckTime + RESCUE.checkEvery : 0
  if (w.stuckTime < RESCUE.stuckFor) return
  p.feathers = feathersForGap(gap, RESCUE.stepRows, MAX_FEATHERS)
  w.stuckTime = 0
  w.rescueCooldown = RESCUE.cooldown
  featherRain(w)
  popup(w, p.x + PLAYER.w / 2, p.y + 20, `+${p.feathers}`)
  emit({ type: 'rescue' })
}
