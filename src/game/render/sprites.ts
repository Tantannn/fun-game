import { CELL } from '@/game/constants'
import { BLOCK_COLORS } from '@/game/palette'
import type { SpriteData } from './spriteData'

const cache = new Map<string, HTMLCanvasElement>()

const makeCanvas = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

export const spriteCanvas = (key: string, data: SpriteData) => {
  const hit = cache.get(key)
  if (hit) return hit
  const c = makeCanvas(data.rows[0].length, data.rows.length)
  const ctx = c.getContext('2d') as CanvasRenderingContext2D
  data.rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const color = data.palette[ch]
      if (!color) return
      ctx.fillStyle = color
      ctx.fillRect(x, y, 1, 1)
    }),
  )
  cache.set(key, c)
  return c
}

// Marble-ish veins, same for every color so the stack reads as one material.
const VEIN = [
  [3, 3], [4, 4], [5, 4], [6, 5], [8, 7], [3, 8], [4, 8],
] as const

export const blockTile = (color: number) => {
  const key = `block${color}`
  const hit = cache.get(key)
  if (hit) return hit
  const col = BLOCK_COLORS[color]
  const c = makeCanvas(CELL, CELL)
  const ctx = c.getContext('2d') as CanvasRenderingContext2D
  const n = CELL
  ctx.fillStyle = '#2b1d3f'
  ctx.fillRect(0, 0, n, n)
  ctx.fillStyle = col.dark
  ctx.fillRect(1, 1, n - 2, n - 2)
  ctx.fillStyle = col.base
  ctx.fillRect(1, 1, n - 3, n - 3)
  ctx.fillStyle = col.light
  ctx.fillRect(1, 1, n - 3, 1)
  ctx.fillRect(1, 1, 1, n - 3)
  ctx.fillRect(n - 4, 3, 1, 1)
  ctx.fillStyle = col.dark
  VEIN.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1))
  cache.set(key, c)
  return c
}
