// Hand-made pixel art. One char = one pixel; '.' is transparent.
export type SpriteData = { rows: string[]; palette: Record<string, string> }

const ANGEL_PALETTE = {
  h: '#ffe066',
  y: '#f7d774',
  s: '#f6cfa8',
  k: '#2b1d3f',
  o: '#3b2a58',
  r: '#ffffff',
  R: '#c3c9ec',
  w: '#ffffff',
  W: '#9fb0e6',
}

const HALO = ['....hhhh....', '...h....h...', '....hhhh....']
const HEAD = ['....oooo....', '...oyyyyo...', '...oyssko...', '...osssso...']
const LOWER = ['...orrrRRo..', '...orrrRRo..', '..orrrrRRRo.', '..oooooooo..']
const FEET_STAND = '....oo.oo...'
const FEET_RUN_A = '...oo...oo..'
const FEET_RUN_B = '.....ooo....'

const WINGS_DOWN = ['ww.orrrro.ww', 'wWworrrrowWw', '.wWorrrRoWw.', '..WorrrRoW..']
const WINGS_MID = ['Ww.orrrro.wW', '.WworrrrowW.', '..WorrrRoW..', '...orrrRo...']
const WINGS_SPREAD = ['wwworrrrowww', 'WWWorrrRoWWW', '...orrrRo...', '...orrrRo...']
const BODY_PLAIN = ['...orrrro...', '...orrrro...', '...orrrRo...', '...orrrRo...']
const HEAD_WINGS_UP = ['....oooo....', 'w..oyyyyo..w', 'Ww.oyssko.wW', '.WwossssowW.']

const angel = (head: string[], body: string[], feet: string): SpriteData => ({
  rows: [...HALO, ...head, ...body, ...LOWER, feet],
  palette: ANGEL_PALETTE,
})

export const ANGEL_FRAMES = {
  idleA: angel(HEAD, WINGS_DOWN, FEET_STAND),
  idleB: angel(HEAD, WINGS_MID, FEET_STAND),
  runA: angel(HEAD, WINGS_MID, FEET_RUN_A),
  runB: angel(HEAD, WINGS_DOWN, FEET_RUN_B),
  jump: angel(HEAD_WINGS_UP, BODY_PLAIN, FEET_RUN_A),
  fall: angel(HEAD, WINGS_SPREAD, FEET_STAND),
}

export const CLOUD: SpriteData = {
  rows: [
    '........wwww............',
    '......wwwwwwww...www....',
    '...wwwwwwwwwwwwwwwwwww..',
    '.wwwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwwwww',
    'wwccwwwwccccwwwwwccwwwww',
    '.cccccccccccccccccccccc.',
    '...cccccc.....cccccc....',
  ],
  palette: { w: '#ffffff', c: '#d8d0f0' },
}

export const HEART: SpriteData = {
  rows: ['.hh.hh.', 'hHhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..', '...h...'],
  palette: { h: '#ff6b8a', H: '#ffd0dc' },
}

export const HEART_EMPTY: SpriteData = { rows: HEART.rows, palette: { h: '#4a3a66', H: '#5e4d80' } }

export const FEATHER: SpriteData = {
  rows: ['......f', '.....ff', '....fFf', '...fFf.', '..fFf..', '.fFf...', 'f......'],
  palette: { f: '#ffffff', F: '#9fb0e6' },
}

export const FEATHER_EMPTY: SpriteData = { rows: FEATHER.rows, palette: { f: '#4a3a66', F: '#3b2f55' } }
