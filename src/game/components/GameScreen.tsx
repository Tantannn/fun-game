import { useRef, type CSSProperties } from 'react'
import { t } from '@/i18n'
import { VIEW_H, VIEW_W } from '@/game/constants'
import { Hud } from './Hud'
import { Overlay } from './Overlay'
import { useGameRuntime } from './useGameRuntime'
import { useIntegerScale } from './useIntegerScale'

export const GameScreen = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { hud, start, togglePause, toggleMute, requestReset, cancelReset } = useGameRuntime(canvasRef)
  const scale = useIntegerScale(VIEW_W, VIEW_H)
  const stageStyle = { '--px': `${scale}px`, width: VIEW_W * scale, height: VIEW_H * scale } as CSSProperties

  return (
    <main className="stage" style={stageStyle}>
      <canvas ref={canvasRef} className="game-canvas" width={VIEW_W} height={VIEW_H} aria-label={t.gameLabel} />
      {hud.screen !== 'title' && <Hud hud={hud} onPause={togglePause} onMute={toggleMute} onReset={requestReset} />}
      <Overlay hud={hud} onStart={start} onResume={togglePause} onReset={requestReset} onCancelReset={cancelReset} />
    </main>
  )
}
