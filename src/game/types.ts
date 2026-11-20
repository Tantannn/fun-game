export type Offset = readonly [dc: number, dr: number]

/** rows[0] is the bottom row; 0 = empty, 1..7 = block color index. */
export type Grid = { rows: number[][] }

export type FallingPiece = {
  id: number
  cells: Offset[]
  color: number
  col: number
  /** world position in rows (float); bottom of the piece */
  y: number
  speed: number
}

export type Player = {
  x: number
  y: number
  vx: number
  vy: number
  onGround: boolean
  facing: 1 | -1
  coyote: number
  jumpBuffer: number
  feathers: number
  hearts: number
  invuln: number
  anim: number
  /** -1 / 1 while sliding on a wall in the air, else 0 */
  wallDir: -1 | 0 | 1
  wallLock: number
}

export type PlayerInput = {
  left: boolean
  right: boolean
  jumpPressed: boolean
  jumpHeld: boolean
}

export type JumpKind = 'ground' | 'wall' | 'air'

export type PlayerEvents = { jump: JumpKind | null; landed: boolean }

export type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
  gravity: number
}

export type Popup = { x: number; y: number; text: string; life: number }

export type Screen = 'title' | 'playing' | 'paused' | 'confirmReset' | 'gameover' | 'victory'

export type GameEvent =
  | { type: 'jump' }
  | { type: 'airJump' }
  | { type: 'land' }
  | { type: 'lock' }
  | { type: 'clear'; lines: number }
  | { type: 'hit' }
  | { type: 'death' }
  | { type: 'victory' }
  | { type: 'start' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'toggleMute' }
  | { type: 'milestone' }
  | { type: 'rescue' }
  | { type: 'gust' }
  | { type: 'gustBlocked' }

export type Hud = {
  screen: Screen
  hearts: number
  feathers: number
  height: number
  score: number
  best: number
  muted: boolean
  newBest: boolean
}
