import type { Grade } from './grade'
import { firstMemory, intervalFor, nextMemory } from './srs'

export const STORAGE_KEY = 'camino.progress.v1'
export const HEARTS_PER_LESSON = 5
export const DAILY_GOAL = 80
export const XP_CORRECT = 10
export const XP_LESSON_BONUS = 20
export const XP_REVIEW = 5
/** Replaying a finished lesson still counts, but pays less than learning it the first time. */
export const XP_REPLAY_CORRECT = 3
/** XP for finishing a story the first time, and for reading it again. */
export const XP_STORY = 20
export const XP_STORY_REPLAY = 5
/** Streak freezes you can hold at once. */
export const MAX_FREEZES = 2
/** A freeze is earned each time the streak reaches a multiple of this many days. */
export const FREEZE_EVERY = 7

/** Review keys for sentence and grammar items start with this, then the exercise id. */
export const EXERCISE_KEY_PREFIX = 'ex:'

export function exerciseKey(exerciseId: string): string {
  return `${EXERCISE_KEY_PREFIX}${exerciseId}`
}

export function isExerciseKey(key: string): boolean {
  return key.startsWith(EXERCISE_KEY_PREFIX)
}

export function exerciseIdOf(key: string): string {
  return key.slice(EXERCISE_KEY_PREFIX.length)
}

export type SrsCard = {
  /**
   * The item this card reviews: a vocabulary id, or `ex:<exercise id>` for a sentence or
   * grammar item. The field keeps its old name so saved progress stays readable.
   */
  vocabId: string
  /** Days from the last answer to `due`. Zero after a miss. */
  interval: number
  due: string
  lapses: number
  /** FSRS memory stability in days. */
  stability: number
  /** FSRS difficulty, 1 (easy) to 10 (hard). */
  difficulty: number
  reps: number
  /** Day of the last graded answer. */
  last: string
}

export type LessonStat = {
  correct: number
  total: number
  at: string
  clears: number
}

export type Progress = {
  xp: number
  streak: number
  /**
   * Streak freezes held. A missed day uses one instead of ending the streak.
   * Earned every FREEZE_EVERY streak days, up to MAX_FREEZES.
   */
  freezes: number
  lastPractice: string | null
  dailyXp: number
  dailyXpDate: string | null
  completedLessons: string[]
  /** Ids of stories read to the end. */
  stories: string[]
  lessonStats: Record<string, LessonStat>
  cards: Record<string, SrsCard>
  sound: boolean
  welcomed: boolean
}

export type SessionSummary = {
  outcome: 'complete' | 'hearts'
  correct: number
  graded: number
  grades: Grade[]
}

export function emptyProgress(): Progress {
  return {
    xp: 0,
    streak: 0,
    freezes: 0,
    lastPractice: null,
    dailyXp: 0,
    dailyXpDate: null,
    completedLessons: [],
    stories: [],
    lessonStats: {},
    cards: {},
    sound: true,
    welcomed: false,
  }
}

export function todayISO(now = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(year!, (month ?? 1) - 1, day)
  date.setDate(date.getDate() + days)
  return todayISO(date)
}

export function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split('-').map(Number)
  const [ty, tm, td] = to.split('-').map(Number)
  const start = Date.UTC(fy!, (fm ?? 1) - 1, fd ?? 1)
  const end = Date.UTC(ty!, (tm ?? 1) - 1, td ?? 1)
  return Math.round((end - start) / 86_400_000)
}

export function dailyXpOn(progress: Progress, today: string): number {
  return progress.dailyXpDate === today ? progress.dailyXp : 0
}

function asNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
}

function positive(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null
}

/**
 * Cards saved before FSRS only had an interval and a lapse count. Give them a memory
 * that matches their schedule, so nothing comes due earlier or later than it would have.
 */
function migratedMemory(interval: number, lapses: number): Pick<SrsCard, 'stability' | 'difficulty' | 'reps'> {
  const start = firstMemory(interval > 0)
  return {
    stability: interval > 0 ? interval : start.stability,
    difficulty: Math.min(10, start.difficulty + 0.75 * lapses),
    reps: Math.max(1, lapses + (interval > 0 ? 1 : 0)),
  }
}

function sanitizeCards(value: unknown): Record<string, SrsCard> {
  if (!value || typeof value !== 'object') return {}
  const cards: Record<string, SrsCard> = {}
  for (const [key, raw] of Object.entries(value)) {
    if (!raw || typeof raw !== 'object') continue
    const card = raw as Partial<SrsCard>
    if (typeof card.due !== 'string') continue
    const interval = asNumber(card.interval)
    const lapses = asNumber(card.lapses)
    const stability = positive(card.stability)
    const difficulty = positive(card.difficulty)
    const memory =
      stability !== null && difficulty !== null
        ? { stability, difficulty: Math.min(10, Math.max(1, difficulty)), reps: Math.max(1, asNumber(card.reps)) }
        : migratedMemory(interval, lapses)
    cards[key] = {
      vocabId: typeof card.vocabId === 'string' ? card.vocabId : key,
      interval,
      due: card.due,
      lapses,
      ...memory,
      last: typeof card.last === 'string' ? card.last : addDays(card.due, -interval),
    }
  }
  return cards
}

export function sanitizeProgress(value: unknown): Progress {
  const base = emptyProgress()
  if (!value || typeof value !== 'object') return base
  const raw = value as Partial<Progress>
  return {
    xp: asNumber(raw.xp),
    streak: asNumber(raw.streak),
    freezes: Math.min(MAX_FREEZES, asNumber(raw.freezes)),
    lastPractice: typeof raw.lastPractice === 'string' ? raw.lastPractice : null,
    dailyXp: asNumber(raw.dailyXp),
    dailyXpDate: typeof raw.dailyXpDate === 'string' ? raw.dailyXpDate : null,
    completedLessons: Array.isArray(raw.completedLessons)
      ? raw.completedLessons.filter((item): item is string => typeof item === 'string')
      : [],
    stories: Array.isArray(raw.stories) ? raw.stories.filter((item): item is string => typeof item === 'string') : [],
    lessonStats:
      raw.lessonStats && typeof raw.lessonStats === 'object'
        ? (raw.lessonStats as Record<string, LessonStat>)
        : {},
    cards: sanitizeCards(raw.cards),
    sound: typeof raw.sound === 'boolean' ? raw.sound : true,
    welcomed: Boolean(raw.welcomed),
  }
}

export function loadProgress(): Progress {
  try {
    if (typeof localStorage === 'undefined') return emptyProgress()
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyProgress()
    return sanitizeProgress(JSON.parse(raw))
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(progress: Progress): void {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Private mode or a full disk should not crash a lesson.
  }
}

function addXp(state: Progress, amount: number, today: string): Progress {
  if (amount <= 0) {
    return state.dailyXpDate === today ? state : { ...state, dailyXp: 0, dailyXpDate: today }
  }
  const sameDay = state.dailyXpDate === today
  return {
    ...state,
    xp: state.xp + amount,
    dailyXp: (sameDay ? state.dailyXp : 0) + amount,
    dailyXpDate: today,
  }
}

/** Days between the last practice and today with no practice at all. */
function missedDays(state: Progress, today: string): number {
  if (!state.lastPractice) return 0
  return Math.max(0, daysBetween(state.lastPractice, today) - 1)
}

/**
 * The streak as of today. Missed days that the freezes cover keep it alive; otherwise it
 * has already ended, even before the next practice writes that down.
 */
export function currentStreak(state: Progress, today: string): number {
  if (!state.lastPractice || state.streak === 0) return 0
  return missedDays(state, today) <= state.freezes ? state.streak : 0
}

export function bumpStreak(state: Progress, today: string): Progress {
  if (state.lastPractice === today) return state
  const missed = missedDays(state, today)
  // A last practice dated after today (the clock went back) ends the streak, as before freezes.
  const kept = state.lastPractice !== null && state.lastPractice < today && state.streak > 0 && missed <= state.freezes
  const streak = kept ? state.streak + 1 : 1
  const freezes = (kept ? state.freezes - missed : state.freezes) + (streak % FREEZE_EVERY === 0 ? 1 : 0)
  return {
    ...state,
    streak,
    freezes: Math.min(MAX_FREEZES, Math.max(0, freezes)),
    lastPractice: today,
  }
}

/** One result per item: any miss in the round counts as a miss. */
function collapseGrades(grades: readonly Grade[]): Map<string, boolean> {
  const results = new Map<string, boolean>()
  for (const grade of grades) results.set(grade.vocabId, (results.get(grade.vocabId) ?? true) && grade.correct)
  return results
}

/**
 * Schedule every graded item. Items answered right for the first time get a card too,
 * so everything learned comes back for review, not only the misses.
 */
export function applyGrades(state: Progress, grades: readonly Grade[], today: string): Progress {
  if (grades.length === 0) return state
  const cards = { ...state.cards }
  for (const [key, correct] of collapseGrades(grades)) {
    const existing = cards[key]
    const memory = existing
      ? nextMemory(existing, correct, daysBetween(existing.last, today))
      : firstMemory(correct)
    const interval = correct ? intervalFor(memory.stability) : 0
    cards[key] = {
      vocabId: key,
      interval,
      due: addDays(today, interval),
      lapses: (existing?.lapses ?? 0) + (correct ? 0 : 1),
      stability: memory.stability,
      difficulty: memory.difficulty,
      reps: (existing?.reps ?? 0) + 1,
      last: today,
    }
  }
  return { ...state, cards }
}

export function applyLessonResult(
  state: Progress,
  lessonId: string,
  summary: SessionSummary,
  today: string,
): { state: Progress; xpGained: number } {
  let next = applyGrades(state, summary.grades, today)
  const replay = state.completedLessons.includes(lessonId)
  const firstClear = summary.outcome === 'complete' && !replay
  const xpGained = summary.correct * (replay ? XP_REPLAY_CORRECT : XP_CORRECT) + (firstClear ? XP_LESSON_BONUS : 0)
  next = addXp(next, xpGained, today)
  if (summary.graded > 0) next = bumpStreak(next, today)
  if (summary.outcome === 'complete' && !next.completedLessons.includes(lessonId)) {
    next = { ...next, completedLessons: [...next.completedLessons, lessonId] }
  }
  const previous = next.lessonStats[lessonId]
  next = {
    ...next,
    lessonStats: {
      ...next.lessonStats,
      [lessonId]: {
        correct: summary.correct,
        total: summary.graded,
        at: today,
        clears: (previous?.clears ?? 0) + (summary.outcome === 'complete' ? 1 : 0),
      },
    },
  }
  return { state: next, xpGained }
}

export function applyReviewResult(
  state: Progress,
  summary: SessionSummary,
  today: string,
): { state: Progress; xpGained: number } {
  let next = applyGrades(state, summary.grades, today)
  const xpGained = summary.correct * XP_REVIEW
  next = addXp(next, xpGained, today)
  if (summary.graded > 0) next = bumpStreak(next, today)
  return { state: next, xpGained }
}

/** A story read to the end: XP (less on a re-read) and a practice day for the streak. */
export function applyStoryResult(
  state: Progress,
  storyId: string,
  today: string,
): { state: Progress; xpGained: number } {
  const first = !state.stories.includes(storyId)
  const xpGained = first ? XP_STORY : XP_STORY_REPLAY
  let next = addXp(state, xpGained, today)
  next = bumpStreak(next, today)
  if (first) next = { ...next, stories: [...next.stories, storyId] }
  return { state: next, xpGained }
}

/** Add lesson ids without changing XP, streak, or review cards. */
export function grantLessons(state: Progress, lessonIds: readonly string[]): Progress {
  const seen = new Set(state.completedLessons)
  const completedLessons = [...state.completedLessons]
  for (const id of lessonIds) {
    if (seen.has(id)) continue
    seen.add(id)
    completedLessons.push(id)
  }
  if (completedLessons.length === state.completedLessons.length) return state
  return { ...state, completedLessons }
}

export function resetProgress(previous: Progress): Progress {
  return { ...emptyProgress(), sound: previous.sound, welcomed: true }
}

function byUrgency(a: SrsCard, b: SrsCard): number {
  return b.lapses - a.lapses || a.due.localeCompare(b.due) || a.vocabId.localeCompare(b.vocabId)
}

/** Keys of every card due today or earlier, misses first. */
export function dueItemKeys(progress: Progress, today: string): string[] {
  return Object.values(progress.cards)
    .filter((card) => card.due <= today)
    .sort(byUrgency)
    .map((card) => card.vocabId)
}

/** Cards to practice early when nothing is due: the soonest and the most missed. */
export function practiceItemKeys(progress: Progress, limit = 8): string[] {
  return Object.values(progress.cards)
    .sort((a, b) => a.due.localeCompare(b.due) || b.lapses - a.lapses)
    .slice(0, limit)
    .map((card) => card.vocabId)
}

/** Vocabulary ids whose last answer in the round was wrong. */
export function missedVocabIds(grades: readonly Grade[]): string[] {
  const last = new Map<string, boolean>()
  for (const grade of grades) {
    if (!isExerciseKey(grade.vocabId)) last.set(grade.vocabId, grade.correct)
  }
  return [...last.entries()].filter(([, correct]) => !correct).map(([id]) => id)
}
