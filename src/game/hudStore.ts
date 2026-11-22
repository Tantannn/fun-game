import { createStore } from '@/core'
import { MAX_HEARTS, START_FEATHERS } from './constants'
import type { Hud } from './types'

export const createHudStore = () =>
  createStore<Hud>({
    screen: 'title',
    hearts: MAX_HEARTS,
    feathers: START_FEATHERS,
    height: 0,
    score: 0,
    best: 0,
    muted: false,
    newBest: false,
  })
