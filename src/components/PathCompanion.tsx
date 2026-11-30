import { useEffect, useState } from 'react'

type Mood = 'idle' | 'celebrate'

type Props = {
  mood: Mood
  className?: string
  onCelebrateEnd?: () => void
}

type Frame = 'idle' | 'flap-up' | 'flap-down' | 'celebrate'

const BASE = import.meta.env.BASE_URL
const FRAME_LIST: Frame[] = ['idle', 'flap-up', 'flap-down', 'celebrate']
const FRAMES: Record<Frame, string> = {
  idle: `${BASE}brand/mascot-idle.webp`,
  'flap-up': `${BASE}brand/mascot-flap-up.webp`,
  'flap-down': `${BASE}brand/mascot-flap-down.webp`,
  celebrate: `${BASE}brand/mascot-celebrate.webp`,
}

const IDLE_CYCLE: Frame[] = ['idle', 'flap-up', 'idle', 'flap-down']
const CELEBRATE_CYCLE: Frame[] = ['flap-up', 'celebrate', 'flap-down', 'celebrate', 'flap-up', 'idle']
const CELEBRATE_MS = 1500
const IDLE_FRAME_MS = 520
const CELEBRATE_FRAME_MS = 240

export function PathCompanion({ mood, className = '', onCelebrateEnd }: Props) {
  const [frame, setFrame] = useState<Frame>('idle')
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (mood !== 'celebrate' || !onCelebrateEnd) return
    const timer = window.setTimeout(onCelebrateEnd, CELEBRATE_MS)
    return () => window.clearTimeout(timer)
  }, [mood, onCelebrateEnd])

  useEffect(() => {
    if (reducedMotion) {
      setFrame(mood === 'celebrate' ? 'celebrate' : 'idle')
      return
    }

    const cycle = mood === 'celebrate' ? CELEBRATE_CYCLE : IDLE_CYCLE
    const stepMs = mood === 'celebrate' ? CELEBRATE_FRAME_MS : IDLE_FRAME_MS
    let index = 0
    setFrame(cycle[0])
    const timer = window.setInterval(() => {
      index = (index + 1) % cycle.length
      setFrame(cycle[index])
    }, stepMs)
    return () => window.clearInterval(timer)
  }, [mood, reducedMotion])

  return (
    <div
      className={`path-companion ${className}`.trim()}
      data-mood={mood}
      data-frame={frame}
      aria-hidden="true"
    >
      <div className="path-companion-stage">
        <span className="path-companion-shadow" />
        <div className="path-companion-motion">
          <div className="path-companion-squash">
            <div className="path-companion-sprite">
              {FRAME_LIST.map((name) => (
                <img
                  key={name}
                  className="path-companion-img"
                  data-active={frame === name ? 'true' : 'false'}
                  src={FRAMES[name]}
                  alt=""
                  width={384}
                  height={384}
                  decoding="async"
                  draggable={false}
                />
              ))}
            </div>
          </div>
        </div>
        {mood === 'celebrate' && !reducedMotion ? (
          <span className="path-companion-spark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : null}
      </div>
    </div>
  )
}
