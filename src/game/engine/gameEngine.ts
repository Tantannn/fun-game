import type { Keyboard, Store } from '@/core'
import { BEST_SCORE_KEY } from '@/game/constants'
import type { GameEvent, Hud, Screen } from '@/game/types'
import { updateEffects } from './effects'
import { stepPlaying } from './playStep'
import { createWorld, type World } from './world'

export type GameView = { world: World; screen: Screen }

export type GameEngine = {
  update: (dt: number) => void
  view: () => GameView
  start: () => void
  togglePause: () => void
  toggleMute: () => void
  /** Goes to 'confirmReset'; `start()` confirms, `cancelReset()` backs out to 'paused'. */
  requestReset: () => void
  cancelReset: () => void
}

type Deps = { keyboard: Keyboard; hud: Store<Hud>; onEvent: (e: GameEvent) => void }

const loadBest = () => {
  try {
    return Number(localStorage.getItem(BEST_SCORE_KEY)) || 0
  } catch {
    return 0
  }
}

const saveBest = (score: number) => {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(score))
  } catch {
    // storage blocked (private mode); best score just won't persist
  }
}

/** Facade: owns screen state and delegates the simulation to playStep. */
export const createGameEngine = ({ keyboard: kb, hud, onEvent }: Deps): GameEngine => {
  let world = createWorld()
  let screen: Screen = 'title'
  let muted = false
  let best = loadBest()
  let newBest = false

  const publish = () => {
    const prev = hud.get()
    const next: Hud = {
      screen,
      hearts: world.player.hearts,
      feathers: world.player.feathers,
      height: Math.max(0, world.maxRow),
      score: world.score,
      best,
      muted,
      newBest,
    }
    const changed = (Object.keys(next) as (keyof Hud)[]).some((k) => next[k] !== prev[k])
    if (changed) hud.set(next)
  }

  const goTo = (next: Screen) => {
    screen = next
    kb.clearPressed()
  }

  // --- transitions -------------------------------------------------------

  const start = () => {
    world = createWorld()
    newBest = false
    goTo('playing')
    onEvent({ type: 'start' })
  }

  const togglePause = () => {
    switch (screen) {
      case 'playing':
        goTo('paused')
        return onEvent({ type: 'pause' })
      case 'paused':
      case 'confirmReset':
        goTo('playing')
        return onEvent({ type: 'resume' })
      case 'title':
      case 'gameover':
      case 'victory':
        return
    }
  }

  const requestReset = () => {
    switch (screen) {
      case 'playing':
        togglePause()
        return goTo('confirmReset')
      case 'paused':
        return goTo('confirmReset')
      case 'gameover':
      case 'victory':
        return start()
      case 'title':
      case 'confirmReset':
        return
    }
  }

  const cancelReset = () => {
    if (screen === 'confirmReset') goTo('paused')
  }

  const toggleMute = () => {
    muted = !muted
    onEvent({ type: 'toggleMute' })
  }

  const finish = () => {
    if (world.score > best) {
      best = world.score
      newBest = true
      saveBest(best)
    }
    goTo(world.ending === 'win' ? 'victory' : 'gameover')
  }

  // --- per-screen update: one handler per screen, input priority top-down ---

  const idle = (dt: number) => {
    world.time += dt
    updateEffects(world, dt)
  }

  const handlers: Record<Screen, (dt: number) => void> = {
    title: (dt) => {
      idle(dt)
      if (kb.consumePressed('confirm')) start()
    },
    playing: (dt) => {
      if (kb.consumePressed('pause')) return togglePause()
      if (kb.consumePressed('reset')) return requestReset()
      if (stepPlaying(world, kb, dt, onEvent)) finish()
    },
    paused: () => {
      if (kb.consumePressed('pause') || kb.consumePressed('confirm')) return togglePause()
      if (kb.consumePressed('reset')) requestReset()
    },
    confirmReset: () => {
      if (kb.consumePressed('confirm') || kb.consumePressed('reset')) return start()
      if (kb.consumePressed('pause')) cancelReset()
    },
    gameover: (dt) => {
      idle(dt)
      if (kb.consumePressed('confirm') || kb.consumePressed('reset')) start()
    },
    victory: (dt) => {
      idle(dt)
      if (kb.consumePressed('confirm') || kb.consumePressed('reset')) start()
    },
  }

  const update = (dt: number) => {
    if (kb.consumePressed('mute')) toggleMute()
    handlers[screen](dt)
    publish()
  }

  publish()
  return { update, view: () => ({ world, screen }), start, togglePause, toggleMute, requestReset, cancelReset }
}
