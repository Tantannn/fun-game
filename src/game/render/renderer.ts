import { VIEW_H, VIEW_W } from '@/game/constants'
import type { GameView } from '@/game/engine/gameEngine'
import { drawBackground, drawPillars } from './drawBackground'
import { drawWorld } from './drawWorld'

export const renderGame = (ctx: CanvasRenderingContext2D, { world: w }: GameView, time: number) => {
  const cam = Math.round(w.camY)
  const s = Math.ceil(w.shake)
  const ox = s ? Math.round((Math.random() * 2 - 1) * s) : 0
  const oy = s ? Math.round((Math.random() * 2 - 1) * s) : 0
  ctx.imageSmoothingEnabled = false
  ctx.save()
  ctx.translate(ox, oy)
  drawBackground(ctx, cam, time)
  drawWorld(ctx, w, cam, time)
  drawPillars(ctx, cam)
  ctx.restore()
  if (w.flash > 0) {
    ctx.fillStyle = `rgba(255,252,235,${Math.min(0.85, w.flash * 0.7)})`
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  }
}
