import { useEffect, useRef } from 'react'
import { todayISO } from './progress'
import { msUntil, notificationsSupported, saveReminder, shouldNotify, showPracticeNotification, type ReminderSettings } from './reminders'

/**
 * While Camino is open (in front or in the background), waits for the reminder time and
 * shows one notification if there has been no practice today.
 */
export function usePracticeReminder(
  settings: ReminderSettings,
  lastPractice: string | null,
  setSettings: (next: ReminderSettings) => void,
): void {
  // The timer reads the latest values when it fires, not the ones from when it was set.
  const latest = useRef({ settings, lastPractice })
  latest.current = { settings, lastPractice }

  useEffect(() => {
    if (!settings.notify || settings.push || !notificationsSupported()) return
    let timer = 0
    const arm = () => {
      timer = window.setTimeout(() => {
        const today = todayISO()
        const current = latest.current
        const visible = document.visibilityState === 'visible'
        if (Notification.permission === 'granted' && shouldNotify(current.settings, current.lastPractice, today, visible)) {
          const next = { ...current.settings, lastNotified: today }
          saveReminder(next)
          setSettings(next)
          void showPracticeNotification().catch(() => undefined)
        }
        arm()
      }, msUntil(settings.time, new Date()))
    }
    arm()
    return () => window.clearTimeout(timer)
  }, [settings.notify, settings.push, settings.time, setSettings])
}
