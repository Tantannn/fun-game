import { t } from '@/i18n'
import { GOAL_ROWS, MAX_FEATHERS, MAX_HEARTS } from '@/game/constants'
import { FEATHER, FEATHER_EMPTY, HEART, HEART_EMPTY } from '@/game/render/spriteData'
import type { Hud as HudState } from '@/game/types'
import { PixelIcon } from './PixelIcon'

type Props = { hud: HudState; onPause: () => void; onMute: () => void; onReset: () => void }

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export const Hud = ({ hud, onPause, onMute, onReset }: Props) => (
  <div className="hud">
    <div className="hud-row">
      <div className="hud-icons" aria-label={`${t.hearts}: ${hud.hearts}`} role="img">
        {range(MAX_HEARTS).map((i) => (
          <PixelIcon key={i} sprite={i < hud.hearts ? HEART : HEART_EMPTY} />
        ))}
      </div>
      <div className="hud-score">{hud.score}</div>
    </div>
    <div className="hud-row">
      <div className="hud-icons" aria-label={`${t.feathers}: ${hud.feathers}`} role="img">
        {range(MAX_FEATHERS).map((i) => (
          <PixelIcon key={i} sprite={i < hud.feathers ? FEATHER : FEATHER_EMPTY} />
        ))}
      </div>
      <div className="hud-height">
        {hud.height}/{GOAL_ROWS}m
      </div>
    </div>
    <div className="hud-buttons">
      <button type="button" className="hud-btn" onClick={onPause} aria-label={t.pauseLabel}>
        II
      </button>
      <button type="button" className="hud-btn" onClick={onMute} aria-label={t.muteLabel} aria-pressed={hud.muted}>
        {hud.muted ? '×' : '♪'}
      </button>
      <button type="button" className="hud-btn" onClick={onReset} aria-label={t.resetLabel}>
        ↺
      </button>
    </div>
  </div>
)
