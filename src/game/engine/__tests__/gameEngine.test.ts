import { describe, expect, it } from 'vitest'
import type { Action, Keyboard } from '@/core'
import { FIXED_DT } from '@/game/constants'
import { createHudStore } from '@/game/hudStore'
import type { GameEvent } from '@/game/types'
import { createGameEngine } from '../gameEngine'

const setup = () => {
  const pressed = new Set<Action>()
  const kb: Keyboard = {
    attach: () => {},
    detach: () => {},
    isDown: () => false,
    consumePressed: (a) => pressed.delete(a),
    clearPressed: () => pressed.clear(),
  }
  const events: GameEvent['type'][] = []
  const engine = createGameEngine({ keyboard: kb, hud: createHudStore(), onEvent: (e) => events.push(e.type) })
  const press = (a: Action) => {
    pressed.add(a)
    engine.update(FIXED_DT)
  }
  const screen = () => engine.view().screen
  return { engine, press, screen, events }
}

describe('gameEngine screen flow', () => {
  it('title → playing → paused → playing', () => {
    const { press, screen } = setup()
    press('confirm')
    expect(screen()).toBe('playing')
    press('pause')
    expect(screen()).toBe('paused')
    press('pause')
    expect(screen()).toBe('playing')
  })

  it('reset asks first; escape backs out to pause, confirm restarts', () => {
    const { press, screen, engine, events } = setup()
    press('confirm')
    const firstWorld = engine.view().world
    press('reset')
    expect(screen()).toBe('confirmReset')
    press('pause')
    expect(screen()).toBe('paused')
    expect(engine.view().world).toBe(firstWorld)
    press('reset')
    expect(screen()).toBe('confirmReset')
    press('confirm')
    expect(screen()).toBe('playing')
    expect(engine.view().world).not.toBe(firstWorld)
    expect(events.filter((e) => e === 'start')).toHaveLength(2)
  })

  it('reset does nothing on the title screen', () => {
    const { press, screen } = setup()
    press('reset')
    expect(screen()).toBe('title')
  })
})
