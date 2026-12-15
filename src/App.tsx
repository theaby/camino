import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { getRedirectResult, onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { isLessonUnlocked, lessonById, lessonIdsBefore, requiredLessonsInLevel, vocab } from './data/catalog'
import { AccountScreen } from './components/AccountScreen'
import { LevelQuiz } from './components/LevelQuiz'
import { PathScreen } from './components/PathScreen'
import { ProfileScreen } from './components/ProfileScreen'
import { ReviewScreen } from './components/ReviewScreen'
import { Session } from './components/Session'
import { StoriesScreen } from './components/StoriesScreen'
import { StoryPlayer } from './components/StoryPlayer'
import { isStoryUnlocked, storyById } from './data/stories'
import { FlameIcon, LearnIcon, MarkIcon, PersonIcon, ReviewIcon, StoryIcon } from './components/Icons'
import { attemptSeed, orderForAttempt } from './lib/lessonOrder'
import { buildReviewRun, dueReviewKeys } from './lib/review'
import { getFirebase } from './lib/firebase'
import { userInitials } from './lib/initials'
import { useSyncedProgress } from './lib/useSyncedProgress'
import { loadReminder, saveReminder, type ReminderSettings } from './lib/reminders'
import { usePracticeReminder } from './lib/usePracticeReminder'
import { disablePush, enablePush, pushSupported, refreshPush } from './lib/push'
import type { PushResult } from './components/ProfileScreen'
import {
  applyLessonResult,
  applyReviewResult,
  applyStoryResult,
  currentStreak,
  dailyXpOn,
  DAILY_GOAL,
  grantLessons,
  resetProgress,
  todayISO,
  type Progress,
  type SessionSummary,
} from './lib/progress'
import { navigate, readRoute, type Route } from './lib/route'
import {
  drawItems,
  itemsForLevel,
  placementItems,
  PLACEMENT_PER_LEVEL,
  startingLevel,
  TEST_OUT_COUNT,
  TEST_OUT_PASS,
  testOutCleared,
  testOutItems,
} from './data/placement'
import { CEFR_LEVELS, type CefrLevel } from './data/types'

export function App() {
  const firebase = getFirebase()
  const configured = firebase !== null
  const { user, authReady } = useAuth(configured)
  const { progress, setProgress, syncState } = useSyncedProgress(user, authReady, configured)
  const [route, setRoute] = useState<Route>(() => readRoute())
  const [attempt, setAttempt] = useState(0)
  const [reviewRun, setReviewRun] = useState<{ exercises: ReturnType<typeof buildReviewRun>; seed: number } | null>(null)
  const [companionMood, setCompanionMood] = useState<'idle' | 'celebrate'>('idle')
  const [reminder, setReminder] = useState<ReminderSettings>(loadReminder)
  usePracticeReminder(reminder, progress.lastPractice, setReminder)

  const updateReminder = (next: ReminderSettings) => {
    saveReminder(next)
    setReminder(next)
  }

  // Keep this device's push document current (time, time zone, subscription). If the
  // subscription or permission is gone, show push as off.
  const uid = user?.uid ?? null
  useEffect(() => {
    if (!firebase || !uid || !reminder.push || !pushSupported()) return
    let cancelled = false
    refreshPush(firebase.db, uid, reminder.time)
      .then((active) => {
        if (!active && !cancelled) updateReminder({ ...loadReminder(), push: false })
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [firebase, uid, reminder.push, reminder.time])

  async function changePush(on: boolean): Promise<PushResult> {
    if (!firebase || !uid) return 'error'
    try {
      if (!on) {
        await disablePush(firebase.db, uid)
        updateReminder({ ...reminder, push: false })
        return 'off'
      }
      const permission = await enablePush(firebase.db, uid, reminder.time)
      if (permission !== 'granted') return permission === 'denied' ? 'denied' : 'error'
      updateReminder({ ...reminder, push: true })
      return 'on'
    } catch {
      return 'error'
    }
  }

  async function signOutEverywhere() {
    if (!firebase) return
    // Reminders belong to the account, so stop them on this device before signing out.
    if (reminder.push && uid) {
      await disablePush(firebase.db, uid).catch(() => undefined)
      updateReminder({ ...reminder, push: false })
    }
    await signOut(firebase.auth)
  }

  useEffect(() => {
    const sync = () => setRoute(readRoute())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    if (route.name !== 'review') setReviewRun(null)
  }, [route])

  const tab: NavName =
    route.name === 'review'
      ? 'review'
      : route.name === 'stories' || route.name === 'story'
        ? 'stories'
        : route.name === 'profile' || route.name === 'account'
          ? 'profile'
          : 'path'
  const today = todayISO()
  const due = dueReviewKeys(progress, today).length
  const streak = currentStreak(progress, today)
  const inLesson = route.name === 'lesson'
  const inReviewRun = route.name === 'review' && reviewRun !== null
  const inStory = route.name === 'story'
  const focused = inLesson || inReviewRun || inStory

  useEffect(() => {
    const label =
      route.name === 'lesson'
        ? 'Lesson'
        : route.name === 'review'
          ? 'Review'
          : route.name === 'stories' || route.name === 'story'
            ? 'Stories'
          : route.name === 'profile'
            ? 'You'
            : route.name === 'account'
              ? 'Account'
              : route.name === 'placement'
                ? 'Placement'
                : route.name === 'test-out'
                  ? 'Test out'
                  : 'Learn'
    document.title = `Camino — ${label}`
  }, [route])

  return (
    <div className="app">
      {focused ? null : (
        <div className="frame">
          <nav className="nav" aria-label="Primary">
            <HomeMark className="nav-brand" />
            <NavButton name="path" current={tab} icon={<LearnIcon />} label="Learn" />
            <NavButton name="review" current={tab} icon={<ReviewIcon />} label="Review" badge={due} />
            <NavButton name="stories" current={tab} icon={<StoryIcon />} label="Stories" />
            <NavButton name="profile" current={tab} icon={<PersonIcon />} label="You" />
          </nav>
          <div className="content">
            <header className="topbar">
              <div className="topbar-inner">
                <HomeMark className="brand" />
                <div className="topbar-tools">
                  <div className="pills">
                    {streak > 0 ? (
                      <span className="pill">
                        <FlameIcon className="flame" />
                        {streak} day streak
                      </span>
                    ) : null}
                    <span className="pill">{dailyXpOn(progress, today)}/{DAILY_GOAL} XP</span>
                    {configured && authReady && !user ? (
                      <button type="button" className="pill pill-button" onClick={() => navigate('/account')}>
                        Sign in
                      </button>
                    ) : null}
                  </div>
                  {user ? <UserAvatar user={user} /> : null}
                </div>
              </div>
            </header>
            <main>
              {route.name === 'path' ? (
                <PathScreen
                  progress={progress}
                  today={today}
                  companionMood={companionMood}
                  onCompanionIdle={() => setCompanionMood('idle')}
                  onDismissWelcome={() => setProgress((current) => ({ ...current, welcomed: true }))}
                />
              ) : null}
              {route.name === 'review' ? (
                <ReviewScreen
                  progress={progress}
                  today={today}
                  onStart={(keys) => {
                    const seed = attemptSeed()
                    setReviewRun({ exercises: buildReviewRun(keys, vocab, seed), seed })
                  }}
                />
              ) : null}
              {route.name === 'stories' ? <StoriesScreen progress={progress} /> : null}
              {route.name === 'placement' ? (
                <PlacementQuiz setProgress={setProgress} />
              ) : null}
              {route.name === 'test-out' ? (
                <TestOut
                  level={route.level}
                  onPass={(ids) => {
                    setProgress((current) => grantLessons(current, ids))
                    navigate('/')
                  }}
                  onCancel={() => navigate('/')}
                />
              ) : null}
              {route.name === 'profile' ? (
                <ProfileScreen
                  progress={progress}
                  today={today}
                  configured={configured}
                  email={user?.email ?? null}
                  syncState={syncState}
                  reminder={reminder}
                  onReminderChange={updateReminder}
                  onPushChange={configured ? changePush : null}
                  onToggleSound={() => setProgress((current) => ({ ...current, sound: !current.sound }))}
                  onReset={() => setProgress((current) => resetProgress(current))}
                  onSignOut={() => void signOutEverywhere()}
                />
              ) : null}
              {route.name === 'account' ? (
                <AccountScreen
                  mode={route.mode}
                  configured={configured}
                  auth={firebase?.auth ?? null}
                  onSignedIn={() => navigate('/')}
                />
              ) : null}
            </main>
          </div>
        </div>
      )}

      {inLesson ? (
        <LessonRoute
          lessonId={route.lessonId}
          attempt={attempt}
          progress={progress}
          onRetry={() => setAttempt((value) => value + 1)}
          onResult={(lessonId, summary) => {
            setProgress((current) => {
              const next = applyLessonResult(current, lessonId, summary, todayISO())
              if (summary.outcome === 'complete' || next.state.streak > current.streak) {
                queueMicrotask(() => setCompanionMood('celebrate'))
              }
              return next.state
            })
          }}
        />
      ) : null}

      {route.name === 'story' ? (
        <StoryRoute
          storyId={route.storyId}
          progress={progress}
          onComplete={(storyId) => {
            setProgress((current) => {
              const next = applyStoryResult(current, storyId, todayISO())
              if (next.state.streak > current.streak) queueMicrotask(() => setCompanionMood('celebrate'))
              return next.state
            })
          }}
        />
      ) : null}

      {inReviewRun && reviewRun ? (
        <Session
          key={`review-${attempt}`}
          title="Review"
          exercises={reviewRun.exercises}
          seed={reviewRun.seed}
          heartsEnabled={false}
          sound={progress.sound}
          preview={(summary) => {
            const next = applyReviewResult(progress, summary, todayISO())
            return { xpGained: next.xpGained, streak: next.state.streak }
          }}
          onResult={(summary) => {
            setProgress((current) => {
              const next = applyReviewResult(current, summary, todayISO())
              if (next.state.streak > current.streak) queueMicrotask(() => setCompanionMood('celebrate'))
              return next.state
            })
          }}
          onExit={() => setReviewRun(null)}
        />
      ) : null}
    </div>
  )
}

function LessonRoute({
  lessonId,
  attempt,
  progress,
  onResult,
  onRetry,
}: {
  lessonId: string
  attempt: number
  progress: Progress
  onResult: (lessonId: string, summary: SessionSummary) => void
  onRetry: () => void
}) {
  const lesson = lessonById(lessonId)
  // A new order and a new shuffle on every attempt. Timed papers keep their written order.
  const run = useMemo(() => {
    const seed = attemptSeed()
    if (!lesson) return { exercises: [], seed }
    const timedPaper = typeof lesson.timedSeconds === 'number' && lesson.timedSeconds > 0
    return { exercises: timedPaper ? lesson.exercises : orderForAttempt(lesson.exercises, seed), seed }
    // `attempt` changes on "Try again", which asks for a new order.
  }, [lesson, attempt])
  if (!lesson) {
    return (
      <section className="panel narrow">
        <h1>That lesson isn’t on the path.</h1>
        <button type="button" className="btn-primary" onClick={() => navigate('/')}>
          Back
        </button>
      </section>
    )
  }
  if (!isLessonUnlocked(lesson.id, progress.completedLessons)) {
    return (
      <section className="panel narrow">
        <h1>Finish the previous lesson first.</h1>
        <p>{lesson.title} is still locked.</p>
        <button type="button" className="btn-primary" onClick={() => navigate('/')}>
          Back to the path
        </button>
      </section>
    )
  }
  const timed = typeof lesson.timedSeconds === 'number' && lesson.timedSeconds > 0 ? lesson.timedSeconds : undefined
  return (
    <Session
      key={`${lesson.id}-${attempt}`}
      title={lesson.title}
      exercises={run.exercises}
      seed={run.seed}
      heartsEnabled={!timed}
      repeatMisses={!timed}
      timedSeconds={timed}
      sound={progress.sound}
      preview={(summary) => {
        const next = applyLessonResult(progress, lesson.id, summary, todayISO())
        return { xpGained: next.xpGained, streak: next.state.streak }
      }}
      onResult={(summary) => onResult(lesson.id, summary)}
      onExit={() => navigate('/')}
      onRetry={onRetry}
    />
  )
}

function StoryRoute({
  storyId,
  progress,
  onComplete,
}: {
  storyId: string
  progress: Progress
  onComplete: (storyId: string) => void
}) {
  const story = storyById(storyId)
  const [seed] = useState(attemptSeed)
  if (!story || !isStoryUnlocked(story, progress.completedLessons)) {
    return (
      <section className="panel narrow">
        <h1>{story ? 'That story is still locked.' : 'That story isn’t here.'}</h1>
        <button type="button" className="btn-primary" onClick={() => navigate('/stories')}>
          Back to stories
        </button>
      </section>
    )
  }
  return (
    <StoryPlayer
      key={story.id}
      story={story}
      sound={progress.sound}
      seed={seed}
      preview={() => {
        const next = applyStoryResult(progress, story.id, todayISO())
        return { xpGained: next.xpGained, streak: next.state.streak }
      }}
      onComplete={() => onComplete(story.id)}
      onExit={() => navigate('/stories')}
    />
  )
}

function useAuth(configured: boolean): { user: User | null; authReady: boolean } {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!configured)

  useEffect(() => {
    const firebase = getFirebase()
    if (!firebase) {
      setAuthReady(true)
      return
    }
    void getRedirectResult(firebase.auth).catch(() => undefined)
    return onAuthStateChanged(firebase.auth, (next) => {
      setUser(next)
      setAuthReady(true)
    })
  }, [configured])

  return { user, authReady }
}

function PlacementQuiz({ setProgress }: { setProgress: (update: (current: Progress) => Progress) => void }) {
  const [seed] = useState(attemptSeed)
  const items = useMemo(() => drawItems(placementItems, PLACEMENT_PER_LEVEL, seed), [seed])
  return (
    <LevelQuiz
      title="Placement"
      intro="Answer without looking things up. This only decides where you start."
      items={items}
      seed={seed}
      summarize={(answers) => {
        const level = startingLevel(answers, items)
        if (level === 'A1') {
          return { title: 'Start at A1', body: 'The basics are still the right place. Nothing is skipped, and your XP stays put.' }
        }
        return {
          title: `Start at ${level}`,
          body: `Lessons before ${level} will be marked done. Your XP and review items stay as they are.`,
        }
      }}
      confirmLabel="Save and continue"
      onConfirm={(answers) => {
        const level = startingLevel(answers, items)
        setProgress((current) => grantLessons(current, lessonIdsBefore(level)))
        navigate('/')
      }}
      onCancel={() => navigate('/')}
    />
  )
}

function TestOut({ level, onPass, onCancel }: { level: string; onPass: (ids: string[]) => void; onCancel: () => void }) {
  const known = CEFR_LEVELS.find((entry) => entry === level)
  const [seed] = useState(attemptSeed)
  const items = useMemo(
    () => (known ? drawItems(itemsForLevel(testOutItems, known), TEST_OUT_COUNT, seed) : []),
    [known, seed],
  )
  if (!known) {
    return (
      <div className="panel">
        <h1>That level isn’t on the path.</h1>
        <button type="button" className="btn-primary" onClick={onCancel}>
          Back
        </button>
      </div>
    )
  }
  const needed = Math.ceil(items.length * TEST_OUT_PASS)
  return (
    <LevelQuiz
      title={`Test out of ${known}`}
      intro={`${needed} of ${items.length} clears this level.`}
      items={items}
      seed={seed}
      summarize={(answers) => {
        const passed = testOutCleared(items, answers)
        return passed
          ? { title: `${known} is done`, body: 'Those lessons are marked done. Your XP does not change.' }
          : { title: 'Not yet', body: `Stay with ${known} for now. Nothing is marked done.` }
      }}
      confirmLabel="Back to the path"
      onConfirm={(answers) => {
        if (testOutCleared(items, answers)) onPass(requiredLessonsInLevel(known as CefrLevel).map((lesson) => lesson.id))
        else onCancel()
      }}
      onCancel={onCancel}
    />
  )
}

function HomeMark({ className }: { className: string }) {
  return (
    <button type="button" className={className} aria-label="Camino, learning path" onClick={() => navigate('/')}>
      <MarkIcon className="mark" />
      <span>Camino</span>
    </button>
  )
}

function UserAvatar({ user }: { user: User }) {
  const photo = user.photoURL?.trim() ?? ''
  const [failed, setFailed] = useState<string | null>(null)
  const showPhoto = photo.length > 0 && failed !== photo
  const who = user.displayName?.trim() || user.email || 'signed in'
  return (
    <button type="button" className="avatar" aria-label={`Account for ${who}`} onClick={() => navigate('/profile')}>
      {showPhoto ? (
        <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setFailed(photo)} />
      ) : (
        <span aria-hidden="true">{userInitials(user)}</span>
      )}
    </button>
  )
}

type NavName = 'path' | 'review' | 'stories' | 'profile'

function NavButton({
  name,
  current,
  icon,
  label,
  badge = 0,
}: {
  name: NavName
  current: NavName
  icon: ReactNode
  label: string
  badge?: number
}) {
  const path = name === 'path' ? '/' : `/${name}`
  const active = current === name
  return (
    <button type="button" className="nav-button" aria-current={active ? 'page' : undefined} onClick={() => navigate(path)}>
      {icon}
      <span>{label}</span>
      {badge > 0 ? <span className="badge">{badge > 9 ? '9+' : badge}</span> : null}
    </button>
  )
}
