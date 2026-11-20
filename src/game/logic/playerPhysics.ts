import { approach } from '@/core'
import { CELL, MAX_HEARTS, PLAYER, START_FEATHERS } from '@/game/constants'
import type { JumpKind, Player, PlayerEvents, PlayerInput } from '@/game/types'
import type { Collider } from './collision'

export const createPlayer = (x: number, y: number): Player => ({
  x,
  y,
  vx: 0,
  vy: 0,
  onGround: false,
  facing: 1,
  coyote: 0,
  jumpBuffer: 0,
  feathers: START_FEATHERS,
  hearts: MAX_HEARTS,
  invuln: 0,
  anim: 0,
  wallDir: 0,
  wallLock: 0,
})

const hitsAt = (col: Collider, x: number, y: number) => col(x, y, PLAYER.w, PLAYER.h).length > 0

const wallSide = (col: Collider, p: Player): -1 | 0 | 1 => {
  // 2.5px probe: in a 1-cell shaft the player hangs 2px off each wall
  if (col(p.x - 2.5, p.y + 2, PLAYER.w, PLAYER.h - 4).length) return -1
  if (col(p.x + 2.5, p.y + 2, PLAYER.w, PLAYER.h - 4).length) return 1
  return 0
}

/** Snap against the actual rects hit, so blocks at any height (falling ones too) stop the player. */
// Only rects ahead of the move count; an overlap that already existed is left to resolveOverlap.
const TOL = 0.01

const moveX = (col: Collider, p: Player, dx: number) => {
  const x0 = p.x
  p.x += dx
  const ahead = col(p.x, p.y, PLAYER.w, PLAYER.h).filter((r) =>
    dx > 0 ? r.x >= x0 + PLAYER.w - TOL : r.x + r.w <= x0 + TOL,
  )
  if (ahead.length === 0) return
  p.x = dx > 0 ? Math.min(...ahead.map((r) => r.x)) - PLAYER.w : Math.max(...ahead.map((r) => r.x + r.w))
  p.vx = 0
}

const moveY = (col: Collider, p: Player, dy: number) => {
  const y0 = p.y
  p.y += dy
  const ahead = col(p.x, p.y, PLAYER.w, PLAYER.h).filter((r) =>
    dy < 0 ? r.y + r.h <= y0 + TOL : r.y >= y0 + PLAYER.h - TOL,
  )
  if (ahead.length === 0) return false
  p.y = dy < 0 ? Math.max(...ahead.map((r) => r.y + r.h)) : Math.min(...ahead.map((r) => r.y)) - PLAYER.h
  p.vy = 0
  return dy < 0
}

/** Which jump (if any) fires this step. Order = priority: ground beats wall beats feather. */
const chooseJump = (p: Player, input: PlayerInput): JumpKind | null => {
  if (p.jumpBuffer > 0 && p.coyote > 0) return 'ground'
  if (p.jumpBuffer > 0 && p.wallDir !== 0) return 'wall'
  if (input.jumpPressed && p.coyote <= 0 && p.feathers > 0) return 'air'
  return null
}

const JUMPS: Record<JumpKind, (p: Player) => void> = {
  ground: (p) => {
    p.vy = PLAYER.jumpV
    p.coyote = 0
  },
  // wall jump is free; feathers are only spent in open air
  wall: (p) => {
    p.vy = PLAYER.wallJumpV
    p.vx = -p.wallDir * PLAYER.wallJumpPush
    p.facing = p.wallDir === 1 ? -1 : 1
    p.wallLock = PLAYER.wallLock
    p.wallDir = 0
  },
  air: (p) => {
    p.vy = PLAYER.airJumpV
    p.feathers--
  },
}

export const stepPlayer = (p: Player, input: PlayerInput, col: Collider, dt: number): PlayerEvents => {
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0)
  p.wallLock = Math.max(0, p.wallLock - dt)
  if (dir !== 0 && p.wallLock <= 0) p.facing = dir > 0 ? 1 : -1
  if (p.wallLock <= 0) p.vx = approach(p.vx, dir * PLAYER.speed, (p.onGround ? PLAYER.accel : PLAYER.airAccel) * dt)

  p.coyote = p.onGround ? PLAYER.coyote : p.coyote - dt
  p.jumpBuffer = input.jumpPressed ? PLAYER.buffer : p.jumpBuffer - dt
  p.wallDir = p.onGround ? 0 : wallSide(col, p)

  const jump = chooseJump(p, input)
  if (jump) {
    JUMPS[jump](p)
    p.jumpBuffer = 0
  }

  const mul = p.vy > 0 && !input.jumpHeld ? PLAYER.lowJumpMul : 1
  p.vy = Math.max(p.vy - PLAYER.gravity * mul * dt, -PLAYER.maxFall)
  if (p.wallDir !== 0 && p.vy < -PLAYER.wallSlide) p.vy = -PLAYER.wallSlide

  const wasGround = p.onGround
  moveX(col, p, p.vx * dt)
  const landed = moveY(col, p, p.vy * dt)
  // 2px probe keeps you grounded on a block that sinks a little each frame
  p.onGround = landed || (p.vy <= 0 && hitsAt(col, p.x, p.y - 2))
  p.invuln = Math.max(0, p.invuln - dt)
  p.anim += dt
  return { jump, landed: p.onGround && !wasGround }
}

/** Nudge distances tried nearest-first: small sideways/up moves beat a big upward teleport. */
const NUDGES: [number, number][] = []
for (let d = 1; d <= CELL; d++) NUDGES.push([0, d], [-d, 0], [d, 0])
for (let d = CELL + 1; d <= CELL * 4; d++) NUDGES.push([0, d])

/** After blocks shift, move the player to the nearest free spot. Returns false if none found. */
export const resolveOverlap = (p: Player, col: Collider) => {
  if (!hitsAt(col, p.x, p.y)) return true
  const free = NUDGES.find(([dx, dy]) => !hitsAt(col, p.x + dx, p.y + dy))
  if (!free) return false
  p.x += free[0]
  p.y += free[1]
  return true
}
