import { useEffect } from 'react'
import { Eagle } from './characters/Eagle'

type Mood = 'idle' | 'celebrate'

type Props = {
  mood: Mood
  className?: string
  onCelebrateEnd?: () => void
}

const CELEBRATE_MS = 1800

/** Cami on the learning path: idle most of the time, cheering after a lesson or a streak day. */
export function PathCompanion({ mood, className = '', onCelebrateEnd }: Props) {
  useEffect(() => {
    if (mood !== 'celebrate' || !onCelebrateEnd) return
    const timer = window.setTimeout(onCelebrateEnd, CELEBRATE_MS)
    return () => window.clearTimeout(timer)
  }, [mood, onCelebrateEnd])

  return (
    <div className={`path-companion ${className}`.trim()} data-mood={mood} aria-hidden="true">
      <div className="path-companion-stage">
        <Eagle mood={mood === 'celebrate' ? 'cheer' : 'idle'} className="path-companion-eagle" />
        {mood === 'celebrate' ? (
          <span className="path-companion-spark">
            <i />
            <i />
            <i />
          </span>
        ) : null}
      </div>
    </div>
  )
}
