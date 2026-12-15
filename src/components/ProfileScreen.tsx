import { useEffect, useState } from 'react'
import { requiredLessons } from '../data/catalog'
import type { SyncState } from '../lib/useSyncedProgress'
import { currentStreak, dailyXpOn, DAILY_GOAL, FREEZE_EVERY, MAX_FREEZES, type Progress } from '../lib/progress'
import { dueReviewKeys } from '../lib/review'
import { navigate } from '../lib/route'
import { downloadCalendarFile, isTime, notificationsSupported, type ReminderSettings } from '../lib/reminders'

type InstallPrompt = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type Props = {
  progress: Progress
  today: string
  configured: boolean
  email: string | null
  syncState: SyncState
  reminder: ReminderSettings
  onReminderChange: (next: ReminderSettings) => void
  onToggleSound: () => void
  onReset: () => void
  onSignOut: () => void
}

export function ProfileScreen({
  progress,
  today,
  configured,
  email,
  syncState,
  reminder,
  onReminderChange,
  onToggleSound,
  onReset,
  onSignOut,
}: Props) {
  const [confirming, setConfirming] = useState(false)
  const [install, setInstall] = useState<InstallPrompt | null>(null)
  const required = requiredLessons()
  const cleared = required.filter((lesson) => progress.completedLessons.includes(lesson.id)).length
  const due = dueReviewKeys(progress, today).length
  const streak = currentStreak(progress, today)

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setInstall(event as InstallPrompt)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  return (
    <div className="panel">
      <p className="kicker">You</p>
      <h1>{email ? 'Your account' : 'On this device'}</h1>
      <p className="lede">{profileLede(configured, email)}</p>
      <AccountCard configured={configured} email={email} syncState={syncState} onSignOut={onSignOut} />
      <div className="stats">
        <Stat label="Streak" value={streak === 1 ? '1 day' : `${streak} days`} />
        <Stat label="XP" value={String(progress.xp)} />
        <Stat label="Lessons" value={`${cleared}/${required.length}`} />
        <Stat label="Due" value={String(due)} />
      </div>
      <section className="panel-card">
        <h2>Daily goal</h2>
        <p>
          {dailyXpOn(progress, today)}/{DAILY_GOAL} XP today. One lesson is about 80 XP.
        </p>
      </section>
      <section className="panel-card">
        <h2>Streak freezes</h2>
        <p>
          {progress.freezes === 0
            ? 'You have no streak freezes yet.'
            : `You have ${progress.freezes} streak ${progress.freezes === 1 ? 'freeze' : 'freezes'}.`}{' '}
          A freeze covers a day you miss, so the streak keeps going. You earn one every {FREEZE_EVERY} streak days and can
          hold {MAX_FREEZES}.
        </p>
      </section>
      <ReminderCard reminder={reminder} onChange={onReminderChange} />
      <section className="panel-card">
        <h2>Sound</h2>
        <p>Short tones for right and wrong answers. Spanish audio uses your browser’s voice.</p>
        <button type="button" className="btn-quiet" aria-pressed={progress.sound} onClick={onToggleSound}>
          {progress.sound ? 'Sound on' : 'Sound off'}
        </button>
      </section>
      <section className="panel-card">
        <h2>Install</h2>
        <p>Add Camino to your home screen for a full-screen app that opens offline after the first visit.</p>
        {install ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              void install.prompt()
              setInstall(null)
            }}
          >
            Install app
          </button>
        ) : (
          <p className="fine">In the browser menu, choose Add to Home Screen or Install.</p>
        )}
      </section>
      <section className="panel-card">
        <h2>Reset</h2>
        <p>
          {email
            ? 'Clears XP, the streak, finished lessons, and review words on your account.'
            : 'Clears XP, the streak, finished lessons, and review words on this device.'}
        </p>
        {confirming ? (
          <div className="row-actions">
            <button type="button" className="btn-danger" onClick={onReset}>
              Confirm reset
            </button>
            <button type="button" className="btn-quiet" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button type="button" className="btn-quiet" onClick={() => setConfirming(true)}>
            Reset progress
          </button>
        )}
      </section>
    </div>
  )
}

function profileLede(configured: boolean, email: string | null): string {
  if (email) return 'This progress is saved to your account and follows you onto your other devices.'
  if (configured) return 'You’re practicing as a guest. Progress stays in this browser until you sign in.'
  return 'Camino doesn’t have an account. Your streak, XP, and review words stay in this browser.'
}

function syncCopy(syncState: SyncState): string {
  if (syncState === 'synced') return 'Synced to your account.'
  if (syncState === 'loading') return 'Signing you in…'
  return 'Saved on this device. Changes sync when you’re back online.'
}

function AccountCard({
  configured,
  email,
  syncState,
  onSignOut,
}: {
  configured: boolean
  email: string | null
  syncState: SyncState
  onSignOut: () => void
}) {
  if (!configured) return null
  if (!email) {
    return (
      <section className="panel-card">
        <h2>Save an account</h2>
        <p>Sign in to keep the same lessons, streak, and review words on your phone and your computer.</p>
        <button type="button" className="btn-primary" onClick={() => navigate('/account')}>
          Sign in
        </button>
      </section>
    )
  }
  return (
    <section className="panel-card" data-sync={syncState}>
      <h2>Signed in</h2>
      <p className="account-email">{email}</p>
      <p>{syncCopy(syncState)}</p>
      <button type="button" className="btn-quiet" onClick={onSignOut}>
        Sign out
      </button>
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function ReminderCard({ reminder, onChange }: { reminder: ReminderSettings; onChange: (next: ReminderSettings) => void }) {
  const supported = notificationsSupported()
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    supported ? Notification.permission : 'unsupported',
  )
  const on = reminder.notify && permission === 'granted'

  async function toggleNotify() {
    if (on) {
      onChange({ ...reminder, notify: false })
      return
    }
    const result = permission === 'granted' ? 'granted' : await Notification.requestPermission()
    setPermission(result)
    if (result === 'granted') onChange({ ...reminder, notify: true })
  }

  return (
    <section className="panel-card reminder-card">
      <h2>Daily reminder</h2>
      <label className="reminder-time">
        <span>Remind me at</span>
        <input
          type="time"
          value={reminder.time}
          onChange={(event) => {
            if (isTime(event.target.value)) onChange({ ...reminder, time: event.target.value })
          }}
        />
      </label>
      <p>
        <strong>Calendar:</strong> adds a daily event at this time to your phone or computer calendar. This one always
        arrives, even when Camino is closed.
      </p>
      <button type="button" className="btn-quiet" onClick={() => downloadCalendarFile(reminder.time)}>
        Add to calendar
      </button>
      <p>
        <strong>Notification:</strong> only while Camino is open or in the background on this device, and only on days
        you haven’t practiced yet. Browsers don’t let a website wake a closed app without a server.
      </p>
      {permission === 'unsupported' ? (
        <p className="fine">This browser can’t show notifications. Use the calendar reminder instead.</p>
      ) : permission === 'denied' ? (
        <p className="fine">Notifications are blocked for Camino. Allow them in the browser’s site settings to turn this on.</p>
      ) : (
        <button type="button" className="btn-quiet" aria-pressed={on} onClick={() => void toggleNotify()}>
          {on ? 'Notification on' : 'Notification off'}
        </button>
      )}
    </section>
  )
}
