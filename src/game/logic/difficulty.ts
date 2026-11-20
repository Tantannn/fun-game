import { ABYSS, SPAWN } from '@/game/constants'

export const spawnInterval = (height: number) =>
  Math.max(SPAWN.minInterval, SPAWN.baseInterval - height * SPAWN.intervalPerRow)

export const fallSpeed = (height: number) => Math.min(SPAWN.maxFall, SPAWN.baseFall + height * SPAWN.fallPerRow)

export const abyssSpeed = (height: number) => Math.min(ABYSS.maxSpeed, ABYSS.baseSpeed + height * ABYSS.speedPerRow)

export const lineScore = (lines: number, table: readonly number[]) => table[Math.min(lines, table.length - 1)]
