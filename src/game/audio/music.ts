import { midiToHz, playNoise, playTone, type Synth } from '@/core'

// Am - F - C - G, eighth-note arps over a soft bass. Hopeful but uneasy.
const CHORDS = [
  [57, 60, 64],
  [53, 57, 60],
  [48, 52, 55],
  [55, 59, 62],
]
const ARP = [0, 1, 2, 1, 0, 2, 1, 2]
const MELODY: (number | null)[] = [
  76, null, 74, 72, null, 72, 74, null, 72, null, 69, null, 67, 69, null, null,
  72, null, 71, 67, null, 64, 67, null, 74, null, 72, 71, null, 67, null, null,
]

export type Music = { start: () => void; stop: () => void }

export const createMusic = (synth: Synth, bpm = 112): Music => {
  const { ctx, musicBus } = synth
  const stepDur = 60 / bpm / 2
  let timer = 0
  let step = 0
  let nextTime = 0

  const schedule = (s: number, when: number) => {
    const bar = Math.floor(s / 8) % CHORDS.length
    const chord = CHORDS[bar]
    const at = when - ctx.currentTime
    playTone(ctx, musicBus, { type: 'square', freq: midiToHz(chord[ARP[s % 8]] + 12), dur: stepDur * 0.9, vol: 0.05, start: at })
    if (s % 4 === 0) playTone(ctx, musicBus, { type: 'triangle', freq: midiToHz(chord[0] - 12), dur: stepDur * 3.5, vol: 0.22, start: at })
    if (s % 2 === 1) playNoise(ctx, musicBus, 0.03, 0.05, at, 6000)
    // melody enters on the second loop
    const loop = Math.floor(s / 32)
    const note = MELODY[s % 32]
    if (loop % 2 === 1 && note) playTone(ctx, musicBus, { type: 'triangle', freq: midiToHz(note), dur: stepDur * 1.8, vol: 0.12, start: at })
  }

  const tick = () => {
    while (nextTime < ctx.currentTime + 0.15) {
      schedule(step, nextTime)
      step++
      nextTime += stepDur
    }
  }

  return {
    start: () => {
      if (timer) return
      step = 0
      nextTime = ctx.currentTime + 0.05
      timer = window.setInterval(tick, 40)
    },
    stop: () => {
      window.clearInterval(timer)
      timer = 0
    },
  }
}
