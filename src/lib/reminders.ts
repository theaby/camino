/**
 * Daily practice reminder settings. A signed-in device can get push reminders from the
 * server (see push.ts). Otherwise there is a calendar event, and a browser notification
 * that only fires while Camino is open in the background.
 * Settings are per device, because notification permission is per device.
 */
export const REMINDER_KEY = 'camino.reminder.v1'

export type ReminderSettings = {
  /** Local time, HH:MM. */
  time: string
  /** Notify on this device when the time comes and today has no practice yet. */
  notify: boolean
  /** Day a notification was last shown, so there is at most one a day. */
  lastNotified: string | null
  /** Push reminders from the server are on for this device (signed-in only). */
  push: boolean
}

export const DEFAULT_REMINDER: ReminderSettings = { time: '19:00', notify: false, lastNotified: null, push: false }

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/

export function isTime(value: string): boolean {
  return TIME.test(value)
}

export function sanitizeReminder(raw: unknown): ReminderSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_REMINDER }
  const value = raw as Partial<ReminderSettings>
  return {
    time: typeof value.time === 'string' && isTime(value.time) ? value.time : DEFAULT_REMINDER.time,
    notify: value.notify === true,
    lastNotified: typeof value.lastNotified === 'string' ? value.lastNotified : null,
    push: value.push === true,
  }
}

export function loadReminder(): ReminderSettings {
  try {
    return sanitizeReminder(JSON.parse(localStorage.getItem(REMINDER_KEY) ?? 'null'))
  } catch {
    return { ...DEFAULT_REMINDER }
  }
}

export function saveReminder(settings: ReminderSettings): void {
  try {
    localStorage.setItem(REMINDER_KEY, JSON.stringify(settings))
  } catch {
    // Private mode or full storage: the reminder just won't persist.
  }
}

/** Milliseconds from now until the next time the clock reads `time`. */
export function msUntil(time: string, now: Date): number {
  const [hours, minutes] = time.split(':').map(Number) as [number, number]
  const target = new Date(now)
  target.setHours(hours, minutes, 0, 0)
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1)
  return target.getTime() - now.getTime()
}

/**
 * Notify only when it's useful: not yet practiced today, not already told, app not in front,
 * and the server isn't already sending this device a push reminder.
 */
export function shouldNotify(settings: ReminderSettings, lastPractice: string | null, today: string, visible: boolean): boolean {
  return settings.notify && !settings.push && lastPractice !== today && settings.lastNotified !== today && !visible
}

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function icsStamp(date: Date): string {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(
    date.getUTCMinutes(),
  )}${pad(date.getUTCSeconds())}Z`
}

/**
 * A repeating daily calendar event in the device's local time (a floating time, so it
 * follows the person when they travel), with an alert when it starts.
 */
export function buildCalendarFile(time: string, url: string, now: Date): string {
  const [hours, minutes] = time.split(':').map(Number) as [number, number]
  const start = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}T${pad(hours)}${pad(minutes)}00`
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Camino//Practice reminder//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:camino-daily-practice',
    `DTSTAMP:${icsStamp(now)}`,
    `DTSTART:${start}`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:Spanish practice on Camino',
    `DESCRIPTION:A lesson or a review keeps the streak going. ${url}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:PT0M',
    'DESCRIPTION:Time for Spanish',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.join('\r\n')}\r\n`
}

export function downloadCalendarFile(time: string): void {
  const url = new URL(import.meta.env.BASE_URL, window.location.origin).toString()
  const blob = new Blob([buildCalendarFile(time, url, new Date())], { type: 'text/calendar;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'camino-reminder.ics'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}

/** Android needs the service worker to show a notification; desktop browsers allow either. */
export async function showPracticeNotification(): Promise<void> {
  const title = 'Time for Spanish'
  const options: NotificationOptions = {
    body: 'A short lesson or a review keeps your streak going.',
    icon: `${import.meta.env.BASE_URL}icons/icon-192.png`,
    tag: 'camino-practice',
  }
  const registration = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined
  if (registration) {
    await registration.showNotification(title, options)
    return
  }
  new Notification(title, options)
}
