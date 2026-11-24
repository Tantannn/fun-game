import { clamp, hexToRgb, lerp } from '@/core'
import { CELL, GOAL_ROWS, VIEW_H, VIEW_W, WELL_W, WELL_X } from '@/game/constants'
import { COLORS, SKY_STOPS } from '@/game/palette'
import { drawPixelText } from './pixelFont'
import { CLOUD } from './spriteData'
import { spriteCanvas } from './sprites'

const BANDS = 16
const BAND_H = VIEW_H / BANDS

type Rgb = [number, number, number]
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
const css = (c: Rgb) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`

const skyColors = (progress: number): [Rgb, Rgb] => {
  const seg = progress * (SKY_STOPS.length - 1)
  const i = Math.min(SKY_STOPS.length - 2, Math.floor(seg))
  const f = seg - i
  const [aTop, aBot] = SKY_STOPS[i]
  const [bTop, bBot] = SKY_STOPS[i + 1]
  return [mixRgb(hexToRgb(aTop), hexToRgb(bTop), f), mixRgb(hexToRgb(aBot), hexToRgb(bBot), f)]
}

/** Banded gradient with a checker dither row between bands — classic pixel sky. */
const drawSky = (ctx: CanvasRenderingContext2D, progress: number) => {
  const [top, bottom] = skyColors(progress)
  const colors = Array.from({ length: BANDS }, (_, k) => css(mixRgb(top, bottom, k / (BANDS - 1))))
  colors.forEach((c, k) => {
    ctx.fillStyle = c
    ctx.fillRect(0, k * BAND_H, VIEW_W, BAND_H)
  })
  colors.slice(1).forEach((c, k) => {
    ctx.fillStyle = c
    const y = (k + 1) * BAND_H - 2
    for (let row = 0; row < 2; row++) for (let x = (row + k) % 2; x < VIEW_W; x += 2) ctx.fillRect(x, y + row, 1, 1)
  })
}

const drawStars = (ctx: CanvasRenderingContext2D, cam: number, progress: number, time: number) => {
  const alpha = clamp(1 - progress * 2.2, 0, 1)
  if (alpha <= 0) return
  ctx.globalAlpha = alpha
  ctx.fillStyle = COLORS.star
  for (let i = 0; i < 48; i++) {
    const x = (i * 73 + 11) % VIEW_W
    const y = (((i * 131 + cam * 0.12) % (VIEW_H + 20)) + VIEW_H + 20) % (VIEW_H + 20) - 10
    const sy = VIEW_H - y
    ctx.fillRect(x, Math.round(sy), 1, 1)
    if (Math.sin(time * 2.5 + i * 1.7) > 0.75) {
      ctx.fillRect(x - 1, Math.round(sy), 3, 1)
      ctx.fillRect(x, Math.round(sy) - 1, 1, 3)
    }
  }
  ctx.globalAlpha = 1
}

const drawClouds = (ctx: CanvasRenderingContext2D, cam: number, progress: number, time: number) => {
  const sprite = spriteCanvas('cloud', CLOUD)
  const par = cam * 0.4
  const gap = 64
  ctx.globalAlpha = clamp(0.2 + progress * 1.2, 0.2, 0.9)
  const first = Math.floor(par / gap) - 1
  for (let k = first; k < first + VIEW_H / gap + 3; k++) {
    const x = Math.round((((k * 97) % 230) + 230) % 230 - 24 + Math.sin(time * 0.3 + k) * 6)
    const y = Math.round(VIEW_H - (k * gap - par))
    ctx.drawImage(sprite, x, y)
  }
  ctx.globalAlpha = 1
}

const drawPillar = (ctx: CanvasRenderingContext2D, x0: number, w: number, cam: number, innerRight: boolean) => {
  ctx.fillStyle = COLORS.pillar
  ctx.fillRect(x0, 0, w, VIEW_H)
  ctx.fillStyle = COLORS.pillarLight
  ctx.fillRect(x0 + 2, 0, 2, VIEW_H)
  ctx.fillStyle = COLORS.pillarShade
  ctx.fillRect(x0 + w - 5, 0, 3, VIEW_H)
  for (let fx = x0 + 9; fx < x0 + w - 6; fx += 6) ctx.fillRect(fx, 0, 1, VIEW_H)
  ctx.fillStyle = COLORS.pillarDark
  ctx.fillRect(innerRight ? x0 + w - 1 : x0, 0, 1, VIEW_H)
  const ring = 96
  for (let k = Math.floor(cam / ring); k <= Math.floor((cam + VIEW_H) / ring) + 1; k++) {
    const sy = Math.round(VIEW_H - (k * ring - cam))
    ctx.fillStyle = COLORS.goldDark
    ctx.fillRect(x0, sy - 1, w, 7)
    ctx.fillStyle = COLORS.gold
    ctx.fillRect(x0, sy, w, 4)
    ctx.fillStyle = COLORS.pillarLight
    ctx.fillRect(x0, sy, w, 1)
  }
}

const drawHeightMarks = (ctx: CanvasRenderingContext2D, cam: number) => {
  for (let r = 10; r <= GOAL_ROWS; r += 10) {
    const sy = Math.round(VIEW_H - (r * CELL - cam))
    if (sy < -8 || sy > VIEW_H + 8) continue
    ctx.fillStyle = COLORS.gold
    ctx.fillRect(WELL_X - 6, sy, 5, 1)
    drawPixelText(ctx, `${r}m`, 4, sy - 2, COLORS.goldDark)
  }
}

const drawGate = (ctx: CanvasRenderingContext2D, cam: number, time: number) => {
  const base = Math.round(VIEW_H - (GOAL_ROWS * CELL - cam))
  if (base < -80 || base > VIEW_H + 80) return
  const glow = 0.35 + Math.sin(time * 2) * 0.1
  ctx.fillStyle = `rgba(255,246,200,${glow})`
  ctx.fillRect(WELL_X, base - 90, WELL_W, 90)
  ctx.fillStyle = COLORS.white
  ctx.fillRect(WELL_X + 36, base - 56, WELL_W - 72, 56)
  ctx.fillRect(WELL_X + 44, base - 64, WELL_W - 88, 8)
  ctx.fillStyle = COLORS.gold
  for (let x = WELL_X + 4; x < WELL_X + WELL_W - 2; x += 8) {
    if (x > WELL_X + 32 && x < WELL_X + WELL_W - 36) continue
    ctx.fillRect(x, base - 60, 2, 60)
  }
  ctx.fillRect(WELL_X, base - 62, WELL_W, 3)
  ctx.fillRect(WELL_X + 30, base - 72, WELL_W - 60, 3)
  ctx.fillRect(WELL_X + 40, base - 78, WELL_W - 80, 3)
  ctx.fillStyle = COLORS.goldDark
  ctx.fillRect(WELL_X, base - 59, WELL_W, 1)
  const cloud = spriteCanvas('cloud', CLOUD)
  for (let x = WELL_X - 16; x < WELL_X + WELL_W; x += 20) ctx.drawImage(cloud, x, base - 4)
}

export const drawBackground = (ctx: CanvasRenderingContext2D, cam: number, time: number) => {
  const progress = clamp(cam / (GOAL_ROWS * CELL), 0, 1)
  drawSky(ctx, progress)
  drawStars(ctx, cam, progress, time)
  drawClouds(ctx, cam, progress, time)
  ctx.fillStyle = 'rgba(16,8,40,0.22)'
  ctx.fillRect(WELL_X, 0, WELL_W, VIEW_H)
  drawGate(ctx, cam, time)
}

export const drawPillars = (ctx: CanvasRenderingContext2D, cam: number) => {
  drawPillar(ctx, 0, WELL_X, cam, true)
  drawPillar(ctx, WELL_X + WELL_W, VIEW_W - WELL_X - WELL_W, cam, false)
  drawHeightMarks(ctx, cam)
}
