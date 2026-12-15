import { describe, expect, it } from 'vitest'
import { buildCalendarFile, DEFAULT_REMINDER, msUntil, sanitizeReminder, shouldNotify } from './reminders'

describe('practice reminders', () => {
  it('waits until the time today, or tomorrow once it has passed', () => {
    const morning = new Date(2026, 11, 15, 8, 0, 0)
    expect(msUntil('19:00', morning)).toBe(11 * 3600_000)
    const evening = new Date(2026, 11, 15, 20, 0, 0)
    expect(msUntil('19:00', evening)).toBe(23 * 3600_000)
    expect(msUntil('20:00', evening)).toBe(24 * 3600_000)
  })

  it('notifies once a day, only without practice, and only when Camino is not in front', () => {
    const on = { ...DEFAULT_REMINDER, notify: true }
    expect(shouldNotify(on, '2026-12-14', '2026-12-15', false)).toBe(true)
    expect(shouldNotify(on, '2026-12-15', '2026-12-15', false)).toBe(false)
    expect(shouldNotify(on, null, '2026-12-15', true)).toBe(false)
    expect(shouldNotify({ ...on, lastNotified: '2026-12-15' }, null, '2026-12-15', false)).toBe(false)
    expect(shouldNotify(DEFAULT_REMINDER, null, '2026-12-15', false)).toBe(false)
    // The server sends push reminders, so the in-app one stays quiet.
    expect(shouldNotify({ ...on, push: true }, null, '2026-12-15', false)).toBe(false)
  })

  it('keeps only valid saved settings', () => {
    expect(sanitizeReminder({ time: '25:00', notify: 'yes' })).toEqual(DEFAULT_REMINDER)
    expect(sanitizeReminder({ time: '07:30', notify: true, lastNotified: '2026-12-15' })).toEqual({
      time: '07:30',
      notify: true,
      lastNotified: '2026-12-15',
      push: false,
    })
    expect(sanitizeReminder({ time: '07:30', push: true }).push).toBe(true)
  })

  it('writes a daily calendar event with an alert', () => {
    const file = buildCalendarFile('07:30', 'https://example.org/camino/', new Date(2026, 11, 15, 9, 0, 0))
    expect(file).toContain('DTSTART:20261215T073000\r\n')
    expect(file).toContain('RRULE:FREQ=DAILY\r\n')
    expect(file).toContain('BEGIN:VALARM\r\n')
    expect(file.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })
})
