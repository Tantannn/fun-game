import { createSynth, playNoise, playTone } from '@/core'
import type { GameEvent } from '@/game/types'
import { createMusic } from './music'

export type GameAudio = { handle: (e: GameEvent) => void; dispose: () => void }

export const createGameAudio = (): GameAudio => {
  const synth = createSynth()
  const { ctx, sfxBus: out } = synth
  const music = createMusic(synth)
  let muted = false

  const tone = (type: OscillatorType, freq: number, dur: number, vol: number, to?: number, start?: number) =>
    playTone(ctx, out, { type, freq, dur, vol, to, start })

  const arp = (notes: number[], gap: number, type: OscillatorType = 'triangle', vol = 0.25) =>
    notes.forEach((f, i) => tone(type, f, gap * 2, vol, undefined, i * gap))

  const handle = (e: GameEvent) => {
    switch (e.type) {
      case 'start':
        synth.resume()
        music.start()
        break
      case 'jump':
        tone('square', 330, 0.1, 0.12, 620)
        break
      case 'airJump':
        arp([880, 1320, 1760], 0.04, 'triangle', 0.18)
        playNoise(ctx, out, 0.15, 0.08, 0, 5000)
        break
      case 'land':
        playNoise(ctx, out, 0.05, 0.12, 0, 900)
        break
      case 'lock':
        tone('square', 110, 0.09, 0.15, 70)
        playNoise(ctx, out, 0.08, 0.2, 0, 700)
        break
      case 'clear':
        arp([523, 659, 784, 1047, 1319].slice(0, 3 + e.lines), 0.06, 'triangle', 0.28)
        break
      case 'hit':
        tone('sawtooth', 240, 0.3, 0.2, 60)
        playNoise(ctx, out, 0.2, 0.3, 0, 1500)
        break
      case 'death':
        music.stop()
        arp([392, 330, 262, 196], 0.12, 'square', 0.15)
        playNoise(ctx, out, 0.5, 0.25, 0, 800)
        break
      case 'victory':
        music.stop()
        arp([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.11, 'triangle', 0.3)
        break
      case 'rescue':
        arp([1047, 1319, 1568, 2093], 0.08, 'triangle', 0.2)
        playNoise(ctx, out, 0.4, 0.06, 0, 7000)
        break
      case 'gust':
        playNoise(ctx, out, 0.18, 0.18, 0, 3000)
        tone('triangle', 660, 0.08, 0.08, 990)
        break
      case 'gustBlocked':
        tone('square', 140, 0.06, 0.08)
        break
      case 'milestone':
        arp([784, 988, 1175], 0.07, 'square', 0.1)
        break
      case 'pause':
        music.stop()
        break
      case 'resume':
        music.start()
        break
      case 'toggleMute':
        synth.resume()
        muted = !muted
        synth.setMuted(muted)
        break
    }
  }

  return {
    handle,
    dispose: () => {
      music.stop()
      synth.close()
    },
  }
}
