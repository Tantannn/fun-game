import { shuffle, type Rng } from '@/core'
import type { Offset } from '@/game/types'

const KINDS = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'] as const
type Kind = (typeof KINDS)[number]

const SHAPES: Record<Kind, Offset[]> = {
  I: [[0, 0], [1, 0], [2, 0], [3, 0]],
  O: [[0, 0], [1, 0], [0, 1], [1, 1]],
  T: [[0, 0], [1, 0], [2, 0], [1, 1]],
  S: [[0, 0], [1, 0], [1, 1], [2, 1]],
  Z: [[1, 0], [2, 0], [0, 1], [1, 1]],
  J: [[0, 0], [1, 0], [2, 0], [0, 1]],
  L: [[0, 0], [1, 0], [2, 0], [2, 1]],
}

const normalize = (cells: Offset[]): Offset[] => {
  const minC = Math.min(...cells.map(([c]) => c))
  const minR = Math.min(...cells.map(([, r]) => r))
  return cells.map(([c, r]) => [c - minC, r - minR] as const)
}

export const rotate = (cells: readonly Offset[], turns: number): Offset[] => {
  let out = [...cells]
  for (let i = 0; i < ((turns % 4) + 4) % 4; i++) out = normalize(out.map(([c, r]) => [r, -c] as const))
  return out
}

export const pieceWidth = (cells: readonly Offset[]) => Math.max(...cells.map(([c]) => c)) + 1

export type RolledPiece = { cells: Offset[]; color: number }

/** 7-bag randomizer: every kind appears once per 7 pieces. */
export const createPieceBag = (rng: Rng) => {
  let bag: Kind[] = []
  return (): RolledPiece => {
    if (bag.length === 0) bag = shuffle([...KINDS], rng)
    const kind = bag.pop() as Kind
    return { cells: rotate(SHAPES[kind], Math.floor(rng() * 4)), color: KINDS.indexOf(kind) + 1 }
  }
}
