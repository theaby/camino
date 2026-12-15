/**
 * Pure scheduling rules for daily practice reminders. No Firebase imports, so the root
 * `npm test` can check them.
 */

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/

export function isTime(value: unknown): value is string {
  return typeof value === 'string' && TIME.test(value)
}

export function isTimeZone(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0 || value.length > 64) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value })
    return true
  } catch {
    return false
  }
}

type Parts = { year: number; month: number; day: number; hour: number; minute: number }

const formatters = new Map<string, Intl.DateTimeFormat>()

function partsIn(instant: Date, timeZone: string): Parts {
  let format = formatters.get(timeZone)
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    })
    formatters.set(timeZone, format)
  }
  const value: Record<string, number> = {}
  for (const part of format.formatToParts(instant)) {
    if (part.type !== 'literal') value[part.type] = Number(part.value)
  }
  return { year: value.year!, month: value.month!, day: value.day!, hour: value.hour!, minute: value.minute! }
}

/** The calendar day in `timeZone` at `instant`, as YYYY-MM-DD (the format of `lastPractice`). */
export function localDate(instant: Date, timeZone: string): string {
  const { year, month, day } = partsIn(instant, timeZone)
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Minutes the zone is ahead of UTC at `instant`. */
function offsetMinutes(instant: Date, timeZone: string): number {
  const p = partsIn(instant, timeZone)
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute)
  return Math.round((asUtc - Math.floor(instant.getTime() / 60_000) * 60_000) / 60_000)
}

/**
 * The instant when the clock in `timeZone` reads the given wall time. A time skipped by a
 * daylight-saving jump lands the same distance after the jump (02:30 becomes 03:30); a time
 * that happens twice picks the first.
 */
function instantFor(year: number, month: number, day: number, hour: number, minute: number, timeZone: string): Date {
  const wall = Date.UTC(year, month - 1, day, hour, minute)
  // Offsets either side of any change that day.
  const before = offsetMinutes(new Date(wall - 14 * 3_600_000), timeZone)
  const after = offsetMinutes(new Date(wall + 14 * 3_600_000), timeZone)
  const candidates = [wall - before * 60_000, wall - after * 60_000].sort((a, b) => a - b)
  for (const candidate of candidates) {
    const p = partsIn(new Date(candidate), timeZone)
    if (p.day === day && p.hour === hour && p.minute === minute) return new Date(candidate)
  }
  return new Date(wall - before * 60_000)
}

/** The next instant strictly after `after` when the clock in `timeZone` reads `time` (HH:MM). */
export function nextReminderAt(time: string, timeZone: string, after: Date): Date {
  const [hour, minute] = time.split(':').map(Number) as [number, number]
  const today = partsIn(after, timeZone)
  for (let add = 0; add < 3; add += 1) {
    const day = new Date(Date.UTC(today.year, today.month - 1, today.day + add))
    const at = instantFor(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), hour, minute, timeZone)
    if (at.getTime() > after.getTime()) return at
  }
  throw new Error(`No reminder time found for ${time} in ${timeZone}`)
}

export type ReminderDoc = {
  time?: unknown
  timeZone?: unknown
  lastSent?: unknown
}

export type ReminderPlan =
  | { kind: 'drop' }
  | { kind: 'skip'; nextAt: Date }
  | { kind: 'send'; nextAt: Date; today: string }

/**
 * What to do with one due reminder: send it (no practice yet today, none sent today),
 * skip to tomorrow, or drop a document that can't be scheduled.
 */
export function planReminder(doc: ReminderDoc, lastPractice: unknown, now: Date): ReminderPlan {
  if (!isTime(doc.time) || !isTimeZone(doc.timeZone)) return { kind: 'drop' }
  const today = localDate(now, doc.timeZone)
  const nextAt = nextReminderAt(doc.time, doc.timeZone, now)
  if (lastPractice === today || doc.lastSent === today) return { kind: 'skip', nextAt }
  return { kind: 'send', nextAt, today }
}

export const REMINDER_MESSAGE = {
  title: 'Time for Spanish',
  body: 'A short lesson or a review keeps your streak going.',
}
