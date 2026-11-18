// The single owner of keyboard events for the app (the "hotkey layer").
// Game code polls actions; nothing else may add window key listeners.
export type Action = 'left' | 'right' | 'jump' | 'down' | 'pause' | 'mute' | 'confirm' | 'reset' | 'gust' | 'spin'

const KEY_MAP: Record<string, Action[]> = {
  ArrowLeft: ['left'],
  KeyA: ['left'],
  ArrowRight: ['right'],
  KeyD: ['right'],
  ArrowUp: ['jump'],
  KeyW: ['jump'],
  KeyZ: ['jump'],
  Space: ['jump', 'confirm'],
  ArrowDown: ['down'],
  KeyS: ['down'],
  Enter: ['confirm'],
  KeyP: ['pause'],
  Escape: ['pause'],
  KeyM: ['mute'],
  KeyR: ['reset'],
  KeyX: ['gust'],
  KeyJ: ['gust'],
  KeyC: ['spin'],
  KeyK: ['spin'],
}

export type Keyboard = {
  attach: (target: Window) => void
  detach: () => void
  isDown: (action: Action) => boolean
  consumePressed: (action: Action) => boolean
  clearPressed: () => void
}

export const createKeyboard = (): Keyboard => {
  const down = new Set<Action>()
  const pressed = new Set<Action>()
  let target: Window | null = null

  const onKeyDown = (e: KeyboardEvent) => {
    const actions = KEY_MAP[e.code]
    if (!actions) return
    e.preventDefault()
    if (e.repeat) return
    actions.forEach((a) => {
      down.add(a)
      pressed.add(a)
    })
  }
  const onKeyUp = (e: KeyboardEvent) => {
    KEY_MAP[e.code]?.forEach((a) => down.delete(a))
  }
  const onBlur = () => down.clear()

  return {
    attach: (t) => {
      target = t
      t.addEventListener('keydown', onKeyDown)
      t.addEventListener('keyup', onKeyUp)
      t.addEventListener('blur', onBlur)
    },
    detach: () => {
      target?.removeEventListener('keydown', onKeyDown)
      target?.removeEventListener('keyup', onKeyUp)
      target?.removeEventListener('blur', onBlur)
      target = null
      down.clear()
      pressed.clear()
    },
    isDown: (a) => down.has(a),
    consumePressed: (a) => pressed.delete(a),
    clearPressed: () => pressed.clear(),
  }
}
