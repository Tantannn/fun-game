import type { Icon } from '@/game/render/sprites'

type Props = { icon: Icon }

/** Decorative pixel icon; 8 source pixels = 1em so it scales with font size. */
export const PixelIcon = ({ icon }: Props) => (
  <img className="pixel-icon" src={icon.src} alt="" style={{ width: `${icon.w / 8}em`, height: `${icon.h / 8}em` }} />
)
