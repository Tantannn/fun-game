import { describe, expect, it } from 'vitest'
import { ANGEL_FRAMES, CLOUD, FEATHER, HEART, type SpriteData } from '../spriteData'

const all: [string, SpriteData][] = [...Object.entries(ANGEL_FRAMES), ['cloud', CLOUD], ['heart', HEART], ['feather', FEATHER]]

describe('sprite data', () => {
  it.each(all)('%s has rectangular rows and known colors', (_, s) => {
    const w = s.rows[0].length
    s.rows.forEach((row) => {
      expect(row).toHaveLength(w)
      ;[...row].forEach((ch) => expect(ch === '.' || ch in s.palette).toBe(true))
    })
  })
})
