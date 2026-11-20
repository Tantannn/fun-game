export const CELL = 12
export const COLS = 10
export const VIEW_W = 192
export const VIEW_H = 256
export const WELL_W = COLS * CELL
export const WELL_X = (VIEW_W - WELL_W) / 2
export const FIXED_DT = 1 / 120

export const GOAL_ROWS = 80
export const MAX_HEARTS = 3
export const MAX_FEATHERS = 3
export const START_FEATHERS = 1

export const PLAYER = {
  w: 8,
  h: 12,
  speed: 74,
  accel: 950,
  airAccel: 650,
  gravity: 640,
  lowJumpMul: 2.3,
  jumpV: 212,
  airJumpV: 196,
  maxFall: 270,
  coyote: 0.1,
  buffer: 0.13,
  invuln: 1.6,
  wallSlide: 42,
  wallJumpV: 205,
  wallJumpPush: 115,
  /** seconds horizontal input is ignored after a wall jump so the kick reads */
  wallLock: 0.12,
} as const

export const ABYSS = {
  startY: -3 * CELL,
  baseSpeed: 2.6,
  speedPerRow: 0.06,
  maxSpeed: 8,
  delay: 4,
  pushPerLine: 3 * CELL,
  maxGap: 13 * CELL,
} as const

export const SPAWN = {
  firstDelay: 1.2,
  baseInterval: 1.6,
  minInterval: 0.85,
  intervalPerRow: 0.009,
  baseFall: 4.8,
  fallPerRow: 0.05,
  maxFall: 9,
  aimedChance: 0.6,
  /** vertical rows a new piece keeps from a falling piece over the same columns */
  minGapRows: 7,
} as const

/** "Heaven never leaves you stuck": free feather when you have no way up. */
export const RESCUE = {
  checkEvery: 0.5,
  stuckFor: 2.5,
  cooldown: 4,
  /** rows a plain jump can step up */
  stepRows: 2,
  /** stuck when the stack is this many rows above anywhere you can walk/jump to */
  stuckGap: 3,
} as const

export const SCORE = {
  perRow: 10,
  lines: [0, 100, 300, 600, 1000],
  goalBonus: 5000,
} as const

export const BEST_SCORE_KEY = 'heavenward.best'
