export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export const approach = (v: number, target: number, step: number) =>
  v < target ? Math.min(v + step, target) : Math.max(v - step, target)

export type Rng = () => number

export const randInt = (rng: Rng, min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min

export const randRange = (rng: Rng, min: number, max: number) => min + rng() * (max - min)

export const shuffle = <T>(items: T[], rng: Rng): T[] => {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export const mixHex = (a: string, b: string, t: number) => {
  const ca = hexToRgb(a)
  const cb = hexToRgb(b)
  const c = ca.map((v, i) => Math.round(lerp(v, cb[i], t)))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}
