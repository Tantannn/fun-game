// 3x5 bitmap font so in-canvas text stays pixel-crisp.
const GLYPHS: Record<string, string[]> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['###', '..#', '###', '#..', '###'],
  '3': ['###', '..#', '.##', '..#', '###'],
  '4': ['#.#', '#.#', '###', '..#', '..#'],
  '5': ['###', '#..', '###', '..#', '###'],
  '6': ['###', '#..', '###', '#.#', '###'],
  '7': ['###', '..#', '.#.', '.#.', '.#.'],
  '8': ['###', '#.#', '###', '#.#', '###'],
  '9': ['###', '#.#', '###', '..#', '###'],
  '+': ['...', '.#.', '###', '.#.', '...'],
  m: ['...', '...', '###', '###', '#.#'],
  x: ['...', '#.#', '.#.', '#.#', '...'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'],
  ' ': ['...', '...', '...', '...', '...'],
}

export const textWidth = (text: string) => text.length * 4 - 1

export const drawPixelText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, shadow?: string) => {
  const draw = (ox: number, oy: number, c: string) => {
    ctx.fillStyle = c
    ;[...text].forEach((ch, i) => {
      const g = GLYPHS[ch]
      if (!g) return
      g.forEach((row, ry) => {
        for (let rx = 0; rx < 3; rx++) if (row[rx] === '#') ctx.fillRect(x + ox + i * 4 + rx, y + oy + ry, 1, 1)
      })
    })
  }
  if (shadow) draw(1, 1, shadow)
  draw(0, 0, color)
}
