import type { Progress } from '../lib/progress'
import { dueReviewKeys, practiceReviewKeys } from '../lib/review'

type Props = {
  progress: Progress
  today: string
  onStart: (keys: string[]) => void
}

/** Items per review round. */
const ROUND_SIZE = 12

export function ReviewScreen({ progress, today, onStart }: Props) {
  const due = dueReviewKeys(progress, today)
  const practice = practiceReviewKeys(progress)

  return (
    <div className="panel">
      <p className="kicker">Review</p>
      <h1>Keep what you learned</h1>
      <p className="lede">
        Every word, sentence, and verb form you practice comes back here just before you are likely to forget it. Right
        answers wait longer each time. Misses come back right away.
      </p>
      {due.length > 0 ? (
        <section className="panel-card">
          <h2>
            {due.length} {due.length === 1 ? 'item' : 'items'} ready
          </h2>
          <p>A few minutes. Listen, build, type, or say each one.</p>
          <button type="button" className="btn-primary" onClick={() => onStart(due.slice(0, ROUND_SIZE))}>
            Start review
          </button>
        </section>
      ) : practice.length > 0 ? (
        <section className="panel-card">
          <h2>You’re caught up</h2>
          <p>Nothing is due right now. You can still practice the {practice.length} items coming up next.</p>
          <button type="button" className="btn-primary" onClick={() => onStart(practice)}>
            Practice early
          </button>
        </section>
      ) : (
        <section className="panel-card">
          <h2>Nothing to review yet</h2>
          <p>Finish a lesson. What you learn will come back here.</p>
        </section>
      )}
    </div>
  )
}
