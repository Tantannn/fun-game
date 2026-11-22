import { randRange } from '@/core'
import type { World } from './world'

export type BurstOpts = { count: number; speed: number; colors: string[]; life?: number; gravity?: number; size?: number }

export const burst = (w: World, x: number, y: number, o: BurstOpts) => {
  for (let i = 0; i < o.count; i++) {
    const a = randRange(w.rng, 0, Math.PI * 2)
    const s = randRange(w.rng, o.speed * 0.3, o.speed)
    const life = (o.life ?? 0.6) * randRange(w.rng, 0.6, 1.2)
    w.particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life,
      maxLife: life,
      color: o.colors[Math.floor(w.rng() * o.colors.length)],
      size: o.size ?? 1,
      gravity: o.gravity ?? 200,
    })
  }
}

export const popup = (w: World, x: number, y: number, text: string) => w.popups.push({ x, y, text, life: 1.1 })

export const updateEffects = (w: World, dt: number) => {
  w.particles = w.particles.filter((p) => {
    p.life -= dt
    p.vy -= p.gravity * dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    return p.life > 0
  })
  w.popups = w.popups.filter((p) => {
    p.life -= dt
    p.y += 18 * dt
    return p.life > 0
  })
  w.clearFlashes = w.clearFlashes.filter((f) => (f.t -= dt) > 0)
  w.shake = Math.max(0, w.shake - dt * 18)
  w.flash = Math.max(0, w.flash - dt * 2.5)
}
