import type { Action, Keyboard } from '@/core'

export const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

export type BotOpts = {
  /** cumulative thresholds: a roll below `upTo` picks that move (first match wins) */
  moves: { upTo: number; action: Action | null }[]
  changeChance: number
  jumpChance: number
  gustChance?: number
}

/** Random-input keyboard for headless simulations. Call tick() once per step. */
export const createBot = (rng: () => number, o: BotOpts): Keyboard & { tick: () => void } => {
  const down = new Set<Action>()
  const pressed = new Set<Action>()
  const press = (a: Action) => {
    pressed.add(a)
    down.add(a)
  }
  return {
    attach: () => {},
    detach: () => {},
    isDown: (a) => down.has(a),
    consumePressed: (a) => pressed.delete(a),
    clearPressed: () => pressed.clear(),
    tick: () => {
      if (rng() < o.changeChance) {
        down.clear()
        const r = rng()
        const move = o.moves.find((m) => r < m.upTo)?.action
        if (move) down.add(move)
      }
      if (rng() < o.jumpChance) press('jump')
      if (rng() < (o.gustChance ?? 0)) press(rng() < 0.5 ? 'gust' : 'spin')
    },
  }
}
