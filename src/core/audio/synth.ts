// Tiny WebAudio synth primitives shared by SFX and music.
export type Synth = {
  ctx: AudioContext
  sfxBus: GainNode
  musicBus: GainNode
  resume: () => void
  setMuted: (muted: boolean) => void
  close: () => void
}

export type ToneOpts = {
  type: OscillatorType
  freq: number
  to?: number
  start?: number
  dur: number
  vol: number
  attack?: number
}

export const createSynth = (): Synth => {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0.8
  master.connect(ctx.destination)
  const sfxBus = ctx.createGain()
  sfxBus.gain.value = 0.55
  sfxBus.connect(master)
  const musicBus = ctx.createGain()
  musicBus.gain.value = 0.35
  musicBus.connect(master)
  return {
    ctx,
    sfxBus,
    musicBus,
    resume: () => {
      if (ctx.state === 'suspended') void ctx.resume()
    },
    setMuted: (muted) => master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.02),
    close: () => void ctx.close(),
  }
}

export const playTone = (ctx: AudioContext, out: AudioNode, o: ToneOpts) => {
  const t0 = ctx.currentTime + (o.start ?? 0)
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = o.type
  osc.frequency.setValueAtTime(o.freq, t0)
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + o.dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(o.vol, t0 + (o.attack ?? 0.005))
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur)
  osc.connect(g).connect(out)
  osc.start(t0)
  osc.stop(t0 + o.dur + 0.02)
}

let noiseBuffer: AudioBuffer | null = null

export const playNoise = (ctx: AudioContext, out: AudioNode, dur: number, vol: number, start = 0, lowpass = 2000) => {
  if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const t0 = ctx.currentTime + start
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer
  const f = ctx.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = lowpass
  const g = ctx.createGain()
  g.gain.setValueAtTime(vol, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(f).connect(g).connect(out)
  src.start(t0)
  src.stop(t0 + dur + 0.02)
}

export const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
