import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { createKeyboard, startFixedLoop } from '@/core'
import { createGameAudio } from '@/game/audio/gameAudio'
import { FIXED_DT } from '@/game/constants'
import { createGameEngine, type GameEngine } from '@/game/engine/gameEngine'
import { createHudStore } from '@/game/hudStore'
import { renderGame } from '@/game/render/renderer'

/** Wires keyboard, audio, engine and render loop to a canvas; tears all down on unmount. */
export const useGameRuntime = (canvasRef: RefObject<HTMLCanvasElement | null>) => {
  const engineRef = useRef<GameEngine | null>(null)
  const [hudStore] = useState(createHudStore)
  const hud = useSyncExternalStore(hudStore.subscribe, hudStore.get)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return
    const keyboard = createKeyboard()
    keyboard.attach(window)
    const audio = createGameAudio()
    const engine = createGameEngine({ keyboard, hud: hudStore, onEvent: audio.handle })
    engineRef.current = engine
    const loop = startFixedLoop(FIXED_DT, engine.update, (time) => renderGame(ctx, engine.view(), time))
    return () => {
      loop.stop()
      keyboard.detach()
      audio.dispose()
      engineRef.current = null
    }
  }, [canvasRef, hudStore])

  return {
    hud,
    start: () => engineRef.current?.start(),
    togglePause: () => engineRef.current?.togglePause(),
    toggleMute: () => engineRef.current?.toggleMute(),
    requestReset: () => engineRef.current?.requestReset(),
    cancelReset: () => engineRef.current?.cancelReset(),
  }
}
