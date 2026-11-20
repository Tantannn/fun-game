// Canvas colors live here (the canvas can't read CSS tokens cheaply per frame).
export type BlockColor = { base: string; light: string; dark: string; glow: string }

const block = (base: string, light: string, dark: string, glow: string): BlockColor => ({ base, light, dark, glow })

/** Index 0 unused; 1..7 match piece kinds I O T S Z J L. Heavenly pastels. */
export const BLOCK_COLORS: BlockColor[] = [
  block('#000000', '#000000', '#000000', '#000000'),
  block('#7fd0f0', '#d4f4ff', '#3f86b8', '#bff0ff'),
  block('#f2c94c', '#fff1a8', '#b07a1e', '#fff3c4'),
  block('#b48cf0', '#e6d4ff', '#6a48a8', '#e2ccff'),
  block('#7fdca0', '#d4ffe0', '#3a9a68', '#ccffe0'),
  block('#f28aa0', '#ffd4dc', '#a8456a', '#ffd0dc'),
  block('#7f9cf0', '#d4deff', '#4058a8', '#ccd8ff'),
  block('#f2a65a', '#ffe0b8', '#b0602a', '#ffe2c4'),
]

/** Sky stops from the abyss-dark bottom to golden heaven at the goal. */
export const SKY_STOPS: [top: string, bottom: string][] = [
  ['#1b1036', '#2c1a4f'],
  ['#2a2266', '#5a3a7a'],
  ['#3d4f9a', '#b06a8a'],
  ['#6fa0d8', '#f2b48a'],
  ['#bfe0ff', '#ffe6a8'],
  ['#fff4d0', '#fffbe8'],
]

export const COLORS = {
  ink: '#1a0f2e',
  pillar: '#e8e2f4',
  pillarShade: '#a99cc8',
  pillarDark: '#6c5f93',
  pillarLight: '#ffffff',
  abyssTop: '#7a3fa0',
  abyss: '#2a0f45',
  abyssDeep: '#12061f',
  abyssEye: '#ff5c8a',
  beam: '#fff6c8',
  gold: '#ffd75e',
  goldDark: '#c08a2a',
  white: '#ffffff',
  cloud: '#ffffff',
  cloudShade: '#d8d0f0',
  star: '#fff8dc',
  text: '#ffffff',
  textShadow: '#1a0f2e',
} as const
