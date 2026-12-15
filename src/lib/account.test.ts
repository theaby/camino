import { describe, expect, it } from 'vitest'
import { lessonIdsBefore, requiredLessonsInLevel } from '../data/catalog'
import { emptyProgress, grantLessons, sanitizeProgress, type Progress, type SrsCard } from './progress'
import { firebaseConfigFrom, guestContribution, mergeAccount } from './account'
import { resolveFirebaseConfig } from './firebase-config'
import { userInitials } from './initials'

type SavedCard = Pick<SrsCard, 'vocabId' | 'interval' | 'due' | 'lapses'> & Partial<SrsCard>

/** Cards are written the way older versions saved them, so every merge test also covers the upgrade. */
function progress(partial: Partial<Omit<Progress, 'cards'>> & { cards?: Record<string, SavedCard> }): Progress {
  return sanitizeProgress({ ...emptyProgress(), ...partial })
}

describe('firebase config', () => {
  it('stays guest-only until the public web config is complete', () => {
    expect(firebaseConfigFrom({})).toBeNull()
    expect(firebaseConfigFrom({ VITE_FIREBASE_API_KEY: 'k', VITE_FIREBASE_PROJECT_ID: 'p' })).toBeNull()
    expect(
      firebaseConfigFrom({
        VITE_FIREBASE_API_KEY: 'k',
        VITE_FIREBASE_AUTH_DOMAIN: 'app.firebaseapp.com',
        VITE_FIREBASE_PROJECT_ID: 'p',
        VITE_FIREBASE_APP_ID: '1:web',
      })?.projectId,
    ).toBe('p')
  })

  it('uses the committed project in production and lets a full env override it', () => {
    expect(resolveFirebaseConfig({}, false)).toBeNull()
    expect(resolveFirebaseConfig({}, true)?.projectId).toBe('camino-ce661')
    expect(resolveFirebaseConfig({ VITE_FIREBASE_API_KEY: '' }, true)?.projectId).toBe('camino-ce661')
    expect(
      resolveFirebaseConfig(
        {
          VITE_FIREBASE_API_KEY: 'k',
          VITE_FIREBASE_AUTH_DOMAIN: 'app.firebaseapp.com',
          VITE_FIREBASE_PROJECT_ID: 'other',
          VITE_FIREBASE_APP_ID: '1:web',
        },
        true,
      )?.projectId,
    ).toBe('other')
    expect(
      resolveFirebaseConfig(
        {
          VITE_FIREBASE_API_KEY: 'demo-api-key',
          VITE_FIREBASE_AUTH_DOMAIN: '127.0.0.1',
          VITE_FIREBASE_PROJECT_ID: 'demo-camino',
          VITE_FIREBASE_APP_ID: '1:0:web:demo',
          VITE_FIREBASE_USE_EMULATOR: 'true',
        },
        false,
      )?.projectId,
    ).toBe('demo-camino')
  })
})

describe('account initials', () => {
  it('uses the name, then the email', () => {
    expect(userInitials({ displayName: 'Jane Doe', email: 'other@camino.test' })).toBe('JD')
    expect(userInitials({ displayName: 'Mathew', email: 'jane.doe@camino.test' })).toBe('M')
    expect(userInitials({ displayName: '  ', email: 'jane.doe@camino.test' })).toBe('JD')
    expect(userInitials({ email: 'mathew@camino.test' })).toBe('M')
    expect(userInitials({ email: 'jane.doe.smith@camino.test' })).toBe('JS')
    expect(userInitials({})).toBe('')
  })
})

describe('account merge', () => {
  it('keeps guest lessons and review cards on the first sign-in', () => {
    const remote = progress({
      xp: 40,
      completedLessons: ['greetings-hello'],
      cards: { hola: { vocabId: 'hola', interval: 1, due: '2026-11-10', lapses: 1 } },
      streak: 2,
      lastPractice: '2026-11-03',
    })
    const guest = progress({
      xp: 30,
      completedLessons: ['numbers-1'],
      lessonStats: { 'numbers-1': { correct: 8, total: 10, at: '2026-11-04', clears: 1 } },
      cards: { adios: { vocabId: 'adios', interval: 0, due: '2026-11-04', lapses: 2 } },
      streak: 1,
      lastPractice: '2026-11-04',
      sound: false,
    })
    const merged = mergeAccount(remote, guest, false)
    expect(merged.completedLessons).toEqual(['greetings-hello', 'numbers-1'])
    expect(merged.cards.hola?.due).toBe('2026-11-10')
    expect(merged.cards.adios?.lapses).toBe(2)
    expect(merged.xp).toBe(40 + 20)
    expect(merged.lastPractice).toBe('2026-11-04')
    expect(merged.sound).toBe(false)
  })

  it('does not add the same guest xp again after it has been linked', () => {
    const guest = progress({ xp: 80, completedLessons: ['greetings-hello'], streak: 1, lastPractice: '2026-11-04' })
    const first = guestContribution(null, guest)
    expect(first.isDelta).toBe(false)
    const account = mergeAccount(emptyProgress(), first.progress, first.isDelta)
    const again = guestContribution(guest, guest)
    expect(again.progress.xp).toBe(0)
    expect(again.progress.completedLessons).toEqual([])
    const second = mergeAccount(account, again.progress, again.isDelta)
    expect(second.xp).toBe(account.xp)
    expect(second.completedLessons).toEqual(['greetings-hello'])
  })

  it('adds only the guest work done after sign-out', () => {
    const baseline = progress({ xp: 80, completedLessons: ['greetings-hello'], dailyXp: 80, dailyXpDate: '2026-11-04' })
    const later = progress({
      xp: 110,
      completedLessons: ['greetings-hello', 'greetings-how'],
      dailyXp: 30,
      dailyXpDate: '2026-11-05',
      cards: { gracias: { vocabId: 'gracias', interval: 0, due: '2026-11-05', lapses: 1 } },
      streak: 2,
      lastPractice: '2026-11-05',
    })
    const extra = guestContribution(baseline, later)
    const remote = progress({
      xp: 80,
      completedLessons: ['greetings-hello'],
      dailyXp: 80,
      dailyXpDate: '2026-11-04',
      streak: 1,
      lastPractice: '2026-11-04',
    })
    const merged = mergeAccount(remote, extra.progress, extra.isDelta)
    expect(merged.xp).toBe(110)
    expect(merged.completedLessons).toEqual(['greetings-hello', 'greetings-how'])
    expect(merged.cards.gracias?.lapses).toBe(1)
    expect(merged.dailyXp).toBe(30)
    expect(merged.dailyXpDate).toBe('2026-11-05')
    expect(merged.streak).toBe(2)
  })

  it('keeps the more urgent copy of a shared review card', () => {
    const remote = progress({
      cards: { hola: { vocabId: 'hola', interval: 7, due: '2026-12-01', lapses: 1 } },
    })
    const extra = progress({
      cards: { hola: { vocabId: 'hola', interval: 0, due: '2026-11-04', lapses: 3 } },
    })
    expect(mergeAccount(remote, extra, true).cards.hola).toMatchObject({ lapses: 3, due: '2026-11-04' })
  })

  it('carries placement and test-out lesson ids without inventing XP', () => {
    const placed = grantLessons(emptyProgress(), lessonIdsBefore('A2'))
    expect(placed.xp).toBe(0)
    expect(placed.completedLessons).toContain('a1-ask')
    expect(placed.completedLessons).not.toContain('a2-pret-ar')

    const first = guestContribution(null, placed)
    const remote = progress({ xp: 20, completedLessons: ['greetings-hello'] })
    const account = mergeAccount(remote, first.progress, first.isDelta)
    expect(account.xp).toBe(20)
    expect(account.completedLessons).toEqual([...new Set(placed.completedLessons)].sort())

    const tested = grantLessons(placed, requiredLessonsInLevel('B1').map((lesson) => lesson.id))
    const delta = guestContribution(placed, tested)
    expect(delta.isDelta).toBe(true)
    expect(delta.progress.xp).toBe(0)
    expect(delta.progress.completedLessons).toEqual(requiredLessonsInLevel('B1').map((lesson) => lesson.id).sort())
    const synced = mergeAccount(account, delta.progress, delta.isDelta)
    expect(synced.xp).toBe(20)
    expect(synced.completedLessons).toContain('b1-story')
    expect(synced.completedLessons).toContain('a1-ask')
    expect(synced.completedLessons).not.toContain('b1-mock-reading')
  })

  it('takes streak freezes from the side whose streak wins', () => {
    const remote = progress({ streak: 9, freezes: 0, lastPractice: '2026-12-10' })
    const staleGuest = progress({ streak: 7, freezes: 1, lastPractice: '2026-12-07' })
    expect(mergeAccount(remote, staleGuest, false)).toMatchObject({ streak: 9, freezes: 0 })
    const newerGuest = progress({ streak: 10, freezes: 0, lastPractice: '2026-12-11' })
    expect(mergeAccount(progress({ streak: 7, freezes: 1, lastPractice: '2026-12-07' }), newerGuest, false)).toMatchObject({
      streak: 10,
      freezes: 0,
    })
    const sameDay = progress({ streak: 9, freezes: 1, lastPractice: '2026-12-10' })
    expect(mergeAccount(remote, sameDay, false).freezes).toBe(0)
  })

  it('sends no freezes from a guest with no newer practice', () => {
    const linked = progress({ streak: 7, freezes: 1, lastPractice: '2026-12-07' })
    expect(guestContribution(linked, linked).progress.freezes).toBe(0)
  })
})
