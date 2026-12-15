import { describe, expect, it } from 'vitest'
import { isTimeZone, localDate, nextReminderAt, planReminder } from './schedule'

const at = (iso: string) => new Date(iso)

describe('reminder schedule', () => {
  it('reads the calendar day in the person’s time zone', () => {
    expect(localDate(at('2026-12-16T03:00:00Z'), 'America/Chicago')).toBe('2026-12-15')
    expect(localDate(at('2026-12-15T23:30:00Z'), 'Asia/Tokyo')).toBe('2026-12-16')
  })

  it('finds the next local reminder time, today or tomorrow', () => {
    expect(nextReminderAt('19:00', 'America/Chicago', at('2026-12-15T20:00:00Z')).toISOString()).toBe('2026-12-16T01:00:00.000Z')
    expect(nextReminderAt('19:00', 'America/Chicago', at('2026-12-16T01:00:00Z')).toISOString()).toBe('2026-12-17T01:00:00.000Z')
    expect(nextReminderAt('07:15', 'Europe/Madrid', at('2026-07-01T10:00:00Z')).toISOString()).toBe('2026-07-02T05:15:00.000Z')
    expect(nextReminderAt('09:00', 'Asia/Kolkata', at('2026-12-15T00:00:00Z')).toISOString()).toBe('2026-12-15T03:30:00.000Z')
  })

  it('keeps the same wall time across daylight saving changes', () => {
    // Spring forward in New York on 8 March 2026: 19:00 EST, then 19:00 EDT.
    expect(nextReminderAt('19:00', 'America/New_York', at('2026-03-07T12:00:00Z')).toISOString()).toBe('2026-03-08T00:00:00.000Z')
    expect(nextReminderAt('19:00', 'America/New_York', at('2026-03-08T00:00:00Z')).toISOString()).toBe('2026-03-08T23:00:00.000Z')
    // Fall back on 1 November 2026: 19:00 EDT, then 19:00 EST.
    expect(nextReminderAt('19:00', 'America/New_York', at('2026-10-31T12:00:00Z')).toISOString()).toBe('2026-10-31T23:00:00.000Z')
    expect(nextReminderAt('19:00', 'America/New_York', at('2026-10-31T23:00:00Z')).toISOString()).toBe('2026-11-02T00:00:00.000Z')
  })

  it('moves a skipped time past the jump and picks the first of a repeated time', () => {
    expect(nextReminderAt('02:30', 'America/New_York', at('2026-03-08T05:00:00Z')).toISOString()).toBe('2026-03-08T07:30:00.000Z')
    expect(nextReminderAt('01:30', 'America/New_York', at('2026-11-01T04:00:00Z')).toISOString()).toBe('2026-11-01T05:30:00.000Z')
  })

  it('checks time zone names', () => {
    expect(isTimeZone('America/Mexico_City')).toBe(true)
    expect(isTimeZone('Mars/Olympus')).toBe(false)
    expect(isTimeZone('')).toBe(false)
    expect(isTimeZone(42)).toBe(false)
  })
})

describe('planReminder', () => {
  const doc = { time: '19:00', timeZone: 'America/Chicago', lastSent: null }
  const now = at('2026-12-16T01:00:00Z') // 19:00 on 15 December in Chicago

  it('sends when there is no practice today and schedules tomorrow', () => {
    expect(planReminder(doc, '2026-12-14', now)).toEqual({ kind: 'send', today: '2026-12-15', nextAt: at('2026-12-17T01:00:00Z') })
    expect(planReminder(doc, undefined, now).kind).toBe('send')
  })

  it('skips a day that already has practice, in the person’s own day', () => {
    expect(planReminder(doc, '2026-12-15', now)).toEqual({ kind: 'skip', nextAt: at('2026-12-17T01:00:00Z') })
  })

  it('sends at most once a day', () => {
    expect(planReminder({ ...doc, lastSent: '2026-12-15' }, null, now).kind).toBe('skip')
  })

  it('drops a document it cannot schedule', () => {
    expect(planReminder({ ...doc, time: '25:00' }, null, now)).toEqual({ kind: 'drop' })
    expect(planReminder({ ...doc, timeZone: 'Nowhere' }, null, now)).toEqual({ kind: 'drop' })
  })
})
