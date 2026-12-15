import { lessonById } from '../data/catalog'
import { isStoryUnlocked, stories } from '../data/stories'
import type { Progress } from '../lib/progress'
import { navigate } from '../lib/route'
import { CAST, type CastId } from './characters/cast'
import { Eagle } from './characters/Eagle'
import { Person } from './characters/Person'

type Props = { progress: Progress }

export function CastAvatar({ id, size = 48, mood = 'idle' }: { id: CastId; size?: number; mood?: 'idle' | 'talk' }) {
  const member = CAST[id]
  if (!member.look) return <Eagle size={size} mood={mood} />
  return <Person look={member.look} size={size} mood={mood} />
}

/** Every story, grouped by level. Locked ones say which lesson opens them. */
export function StoriesScreen({ progress }: Props) {
  return (
    <div className="panel">
      <p className="kicker">Stories</p>
      <h1>Read and listen</h1>
      <p className="lede">
        Short scenes with Lucía, Mateo, Doña Rosa, Diego, and Cami. Tap any word for its meaning, and answer as you go.
      </p>
      <ul className="story-list">
        {stories.map((story) => {
          const open = isStoryUnlocked(story, progress.completedLessons)
          const done = progress.stories.includes(story.id)
          const speakers = [
            ...new Set(story.steps.flatMap((step) => (step.kind === 'line' && step.speaker !== 'narrator' ? [step.speaker] : []))),
          ]
          const gate = lessonById(story.unlockAfter)
          return (
            <li key={story.id}>
              <button
                type="button"
                className="story-card"
                data-locked={open ? 'false' : 'true'}
                disabled={!open}
                onClick={() => navigate(`/story/${story.id}`)}
              >
                <span className="story-cast" aria-hidden="true">
                  {speakers.slice(0, 3).map((id) => (
                    <CastAvatar key={id} id={id} size={44} />
                  ))}
                </span>
                <span className="story-text">
                  <span className="story-level">
                    {story.level}
                    {done ? ' · Read' : ''}
                  </span>
                  <span className="story-title" lang="es">
                    {story.title}
                  </span>
                  <span className="story-sub">
                    {open ? story.titleEn : `Opens after “${gate?.title ?? story.unlockAfter}”`}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
