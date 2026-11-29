import { t } from '@/i18n'
import type { Hud } from '@/game/types'

type Props = {
  hud: Hud
  onStart: () => void
  onResume: () => void
  onReset: () => void
  onCancelReset: () => void
}

const PauseMenu = ({ onResume, onReset }: { onResume: () => void; onReset: () => void }) => (
  <>
    <h2 className="title">{t.paused}</h2>
    <div className="btn-col">
      <button type="button" className="btn" onClick={onResume} autoFocus>
        {t.resume}
      </button>
      <button type="button" className="btn btn-secondary" onClick={onReset}>
        {t.restart}
      </button>
    </div>
  </>
)

const ConfirmReset = ({ onYes, onNo }: { onYes: () => void; onNo: () => void }) => (
  <>
    <h2 className="title">{t.confirmResetTitle}</h2>
    <p className="tagline">{t.confirmResetText}</p>
    <div className="btn-col">
      <button type="button" className="btn" onClick={onYes}>
        {t.confirmYes}
      </button>
      <button type="button" className="btn btn-secondary" onClick={onNo} autoFocus>
        {t.confirmNo}
      </button>
    </div>
    <p className="hint">{t.confirmHint}</p>
  </>
)

const Title = ({ onStart }: { onStart: () => void }) => (
  <>
    <h1 className="title">{t.title}</h1>
    <p className="tagline">{t.tagline}</p>
    <p className="pitch">{t.pitch}</p>
    <ul className="rules">
      {t.rules.map((r) => (
        <li key={r}>{r}</li>
      ))}
    </ul>
    <dl className="controls">
      {t.controls.map(([k, v]) => (
        <div key={k} className="control">
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
    <button type="button" className="btn" onClick={onStart} autoFocus>
      {t.start}
    </button>
    <p className="hint">{t.pressStart}</p>
  </>
)

const Result = ({ hud, onStart }: { hud: Hud; onStart: () => void }) => {
  const won = hud.screen === 'victory'
  return (
    <>
      <h2 className={won ? 'title title-win' : 'title'}>{won ? t.victoryTitle : t.gameOverTitle}</h2>
      <p className="tagline">{won ? t.victoryText : t.gameOverText}</p>
      <dl className="stats">
        <div>
          <dt>{t.height}</dt>
          <dd>{hud.height}m</dd>
        </div>
        <div>
          <dt>{t.score}</dt>
          <dd>{hud.score}</dd>
        </div>
        <div>
          <dt>{t.best}</dt>
          <dd>{hud.best}</dd>
        </div>
      </dl>
      {hud.newBest && <p className="new-best">{t.newBest}</p>}
      <button type="button" className="btn" onClick={onStart} autoFocus>
        {t.retry}
      </button>
      <p className="hint">{t.pressStart}</p>
    </>
  )
}

/** Exhaustive: adding a Screen without a case here is a compile error. */
const panelContent = ({ hud, onStart, onResume, onReset, onCancelReset }: Props) => {
  switch (hud.screen) {
    case 'playing':
      return null
    case 'title':
      return (
        <>
          <Title onStart={onStart} />
          <p className="credit">{t.credit}</p>
        </>
      )
    case 'paused':
      return <PauseMenu onResume={onResume} onReset={onReset} />
    case 'confirmReset':
      return <ConfirmReset onYes={onStart} onNo={onCancelReset} />
    case 'gameover':
    case 'victory':
      return <Result hud={hud} onStart={onStart} />
  }
}

export const Overlay = (props: Props) => {
  const content = panelContent(props)
  if (!content) return null
  return (
    <section className={`overlay overlay-${props.hud.screen}`} role="dialog" aria-modal="true" aria-label={t.title}>
      <div className="panel">{content}</div>
    </section>
  )
}
