import type { SpriteData } from '@/game/render/spriteData'

type Props = { sprite: SpriteData; label?: string }

/** Renders a pixel sprite as crisp SVG rects (scales with font size). */
export const PixelIcon = ({ sprite, label }: Props) => {
  const w = sprite.rows[0].length
  const h = sprite.rows.length
  return (
    <svg
      className="pixel-icon"
      viewBox={`0 0 ${w} ${h}`}
      width={`${w / 8}em`}
      height={`${h / 8}em`}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {sprite.rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          sprite.palette[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={sprite.palette[ch]} /> : null,
        ),
      )}
    </svg>
  )
}
