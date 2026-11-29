import { CELL } from '@/game/constants'
import angelUrl from './art/angel.png'
import blocksUrl from './art/blocks.png'
import cloudUrl from './art/cloud.png'
import featherEmptyUrl from './art/feather-empty.png'
import featherUrl from './art/feather.png'
import heartEmptyUrl from './art/heart-empty.png'
import heartUrl from './art/heart.png'

/** Order of the frames in angel.png, left to right, each ANGEL_W wide. */
export const ANGEL_FRAMES = ['idleA', 'idleB', 'runA', 'runB', 'jump', 'fall'] as const
export type AngelFrame = (typeof ANGEL_FRAMES)[number]
const ANGEL_W = 12

/** HUD icons are plain <img>s; w/h are the PNG's pixel size. */
export type Icon = { src: string; w: number; h: number }
export const ICONS = {
  heart: { src: heartUrl, w: 7, h: 6 },
  heartEmpty: { src: heartEmptyUrl, w: 7, h: 6 },
  feather: { src: featherUrl, w: 7, h: 7 },
  featherEmpty: { src: featherEmptyUrl, w: 7, h: 7 },
} satisfies Record<string, Icon>

type Art = { angel: HTMLCanvasElement[]; blocks: HTMLCanvasElement[]; cloud: HTMLImageElement; feather: HTMLImageElement }
let art: Art | null = null

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load ${src}`))
    img.src = src
  })

/** Cuts a horizontal strip into equal-width frames. */
const slice = (sheet: HTMLImageElement, w: number) =>
  Array.from({ length: sheet.width / w }, (_, k) => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = sheet.height
    ;(c.getContext('2d') as CanvasRenderingContext2D).drawImage(sheet, k * w, 0, w, sheet.height, 0, 0, w, sheet.height)
    return c
  })

/** Must resolve before the first frame is drawn. */
export const loadArt = async () => {
  const [angel, blocks, cloud, feather] = await Promise.all([angelUrl, blocksUrl, cloudUrl, featherUrl].map(loadImage))
  art = { angel: slice(angel, ANGEL_W), blocks: slice(blocks, CELL), cloud, feather }
}

const loaded = () => {
  if (!art) throw new Error('loadArt() must finish before drawing')
  return art
}

export const angelSprite = (frame: AngelFrame) => loaded().angel[ANGEL_FRAMES.indexOf(frame)]
/** color is a piece kind 1..7, matching the tiles in blocks.png left to right. */
export const blockTile = (color: number) => loaded().blocks[color - 1]
export const cloudSprite = () => loaded().cloud
export const featherSprite = () => loaded().feather
