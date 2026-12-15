import { describe, expect, it } from 'vitest'
import { course, vocab } from '../data/course'
import { allLessons, exerciseById, isLessonUnlocked, vocabById } from '../data/catalog'
import { draftReady, settleExercise, vocabIdsOf } from './grade'
import { orderForAttempt } from './lessonOrder'
import {
  addDays,
  applyGrades,
  applyLessonResult,
  applyReviewResult,
  bumpStreak,
  currentStreak,
  dailyXpOn,
  dueItemKeys,
  emptyProgress,
  exerciseKey,
  sanitizeProgress,
  XP_LESSON_BONUS,
  XP_REPLAY_CORRECT,
} from './progress'
import { buildReviewExercises, buildReviewRun, reviewKeyFor } from './review'
import { buildHintIndex, segmentWithHints } from './hints'
import { pickSpanishVoice } from './speech'
import { firstMemory, intervalFor, nextMemory, retrievability } from './srs'
import { answersMatch, conjugateMatch, markAnswer, normalize, speakMatch } from './text'

describe('answers', () => {
  it('ignores an ellipsis like other punctuation', () => {
    expect(normalize('Quizá salga temprano… no: quizá salgo temprano')).toBe(normalize('quiza salga temprano no quiza salgo temprano'))
    expect(markAnswer('Quizá salga temprano... no, quizá salgo temprano', 'Quizá salga temprano… no: quizá salgo temprano').match).toBe(true)
  })

  it('ignores accents, case, and Spanish punctuation', () => {
    expect(normalize('  ¿Cómo estás? ')).toBe('como estas')
    expect(answersMatch('adios', 'Adiós')).toBe(true)
    expect(answersMatch('la estacion', 'estación', ['la estación'])).toBe(true)
    expect(answersMatch('hola amigo', 'adiós')).toBe(false)
    expect(conjugateMatch('hablé', 'hablé')).toBe(true)
    expect(conjugateMatch('hable', 'hablé')).toBe(false)
  })

  it('accepts a missing accent and flags it, and keeps ñ distinct from n', () => {
    expect(markAnswer('hablé', 'hablé')).toEqual({ match: true, missingMark: false })
    expect(markAnswer('hable', 'hablé')).toEqual({ match: true, missingMark: true })
    expect(markAnswer('como', 'como')).toEqual({ match: true, missingMark: false })
    expect(markAnswer('Mexico', 'México')).toEqual({ match: true, missingMark: true })
    expect(markAnswer('comí', 'hablé').match).toBe(false)
    expect(markAnswer('niño', 'niño')).toEqual({ match: true, missingMark: false })
    expect(markAnswer('nino', 'niño')).toEqual({ match: false, missingMark: false })
    expect(markAnswer('ano', 'año')).toEqual({ match: false, missingMark: false })
    const flagged = settleExercise(
      { id: 't', type: 'conjugate', prompt: 'yo (hablar)', answer: 'hablé', vocabIds: ['hable'] },
      { kind: 'conjugate', value: 'hable' },
    )
    expect(flagged.correct).toBe(true)
    expect(flagged.heart).toBe(false)
    expect(flagged.note).toMatch(/accent/)
    const exact = settleExercise(
      { id: 't2', type: 'type', direction: 'en-es', prompt: 'station', answer: 'estación', vocabIds: ['estacion'] },
      { kind: 'type', value: 'estación' },
    )
    expect(exact.correct).toBe(true)
    expect(exact.note).toBeUndefined()
  })

  it('accepts a heard phrase with extra words', () => {
    expect(speakMatch('hola amigo', 'Hola')).toBe(true)
    expect(speakMatch('buenos dias', 'Buenos días')).toBe(true)
    expect(speakMatch('quiero', 'quiero un boleto')).toBe(false)
    expect(speakMatch('donde esta el bano', '¿Dónde está el baño?')).toBe(true)
  })
})

describe('streak and review scheduling', () => {
  it('starts, continues, and resets a streak', () => {
    const first = bumpStreak(emptyProgress(), '2026-11-04')
    expect(first.streak).toBe(1)
    expect(bumpStreak(first, '2026-11-04').streak).toBe(1)
    expect(bumpStreak(first, '2026-11-05').streak).toBe(2)
    expect(bumpStreak(first, '2026-11-07').streak).toBe(1)
  })

  it('earns a streak freeze every seven days and spends it on a missed day', () => {
    let state = emptyProgress()
    for (let day = 1; day <= 7; day++) state = bumpStreak(state, `2026-11-0${day}`)
    expect(state).toMatchObject({ streak: 7, freezes: 1 })
    expect(currentStreak(state, '2026-11-09')).toBe(7)
    const kept = bumpStreak(state, '2026-11-09')
    expect(kept).toMatchObject({ streak: 8, freezes: 0 })
    expect(currentStreak(kept, '2026-11-11')).toBe(0)
    expect(bumpStreak(kept, '2026-11-11')).toMatchObject({ streak: 1, freezes: 0 })
  })

  it('holds at most two freezes and resets when the gap is longer than the freezes', () => {
    let state = emptyProgress()
    for (let day = 1; day <= 21; day++) state = bumpStreak(state, addDays('2026-11-01', day - 1))
    expect(state).toMatchObject({ streak: 21, freezes: 2 })
    expect(bumpStreak(state, addDays(state.lastPractice!, 3))).toMatchObject({ streak: 22, freezes: 0 })
    expect(bumpStreak(state, addDays(state.lastPractice!, 4))).toMatchObject({ streak: 1, freezes: 2 })
    expect(sanitizeProgress({ freezes: 9 }).freezes).toBe(2)
  })

  it('ends the streak when the clock goes back past the last practice', () => {
    const state = { ...emptyProgress(), streak: 5, freezes: 1, lastPractice: '2026-11-12' }
    expect(bumpStreak(state, '2026-11-11')).toMatchObject({ streak: 1, lastPractice: '2026-11-11' })
  })

  it('schedules misses now, and brings back right answers too', () => {
    const missed = applyLessonResult(
      emptyProgress(),
      'greetings-hello',
      {
        outcome: 'hearts',
        correct: 1,
        graded: 2,
        grades: [
          { vocabId: 'hola', correct: true },
          { vocabId: 'adios', correct: false },
        ],
      },
      '2026-11-04',
    ).state
    expect(missed.completedLessons).toEqual([])
    expect(missed.cards.adios).toMatchObject({ due: '2026-11-04', interval: 0, lapses: 1 })
    expect(missed.cards.hola).toMatchObject({ due: '2026-11-08', interval: 4, lapses: 0, reps: 1, last: '2026-11-04' })
    expect(dueItemKeys(missed, '2026-11-04')).toEqual(['adios'])
    expect(dueItemKeys(missed, '2026-11-08')).toEqual(['adios', 'hola'])

    const reviewed = applyReviewResult(
      missed,
      { outcome: 'complete', correct: 1, graded: 1, grades: [{ vocabId: 'adios', correct: true }] },
      '2026-11-04',
    ).state
    expect(reviewed.cards.adios?.due).toBe(addDays('2026-11-04', 1))
    expect(dueItemKeys(reviewed, '2026-11-04')).toEqual([])

    const missedAgain = applyReviewResult(
      reviewed,
      { outcome: 'complete', correct: 0, graded: 1, grades: [{ vocabId: 'adios', correct: false }] },
      '2026-11-05',
    ).state
    expect(missedAgain.cards.adios).toMatchObject({ interval: 0, due: '2026-11-05', lapses: 2 })
  })

  it('awards the lesson bonus once and keeps daily XP on the practice day', () => {
    const first = applyLessonResult(
      emptyProgress(),
      'greetings-hello',
      { outcome: 'complete', correct: 2, graded: 2, grades: [] },
      '2026-11-04',
    )
    expect(first.xpGained).toBe(20 + XP_LESSON_BONUS)
    expect(first.state.completedLessons).toEqual(['greetings-hello'])
    expect(first.state.streak).toBe(1)
    expect(dailyXpOn(first.state, '2026-11-04')).toBe(first.xpGained)

    const replay = applyLessonResult(
      first.state,
      'greetings-hello',
      { outcome: 'complete', correct: 2, graded: 2, grades: [] },
      '2026-11-04',
    )
    expect(replay.xpGained).toBe(2 * XP_REPLAY_CORRECT)
    expect(replay.xpGained).toBeLessThan(first.xpGained)
    expect(replay.state.completedLessons).toEqual(['greetings-hello'])
    expect(isLessonUnlocked('greetings-how', replay.state.completedLessons)).toBe(true)
    expect(isLessonUnlocked('numbers-1', replay.state.completedLessons)).toBe(false)
  })

  it('spaces reviews further apart after each on-time success', () => {
    let state = applyGrades(emptyProgress(), [{ vocabId: 'hola', correct: true }], '2026-01-01')
    const gaps: number[] = []
    for (let round = 0; round < 4; round++) {
      const card = state.cards.hola!
      gaps.push(card.interval)
      state = applyGrades(state, [{ vocabId: 'hola', correct: true }], card.due)
    }
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]!).toBeGreaterThan(gaps[i - 1]!)
    const lapse = applyGrades(state, [{ vocabId: 'hola', correct: false }], state.cards.hola!.due).cards.hola!
    expect(lapse.interval).toBe(0)
    expect(lapse.stability).toBeLessThan(state.cards.hola!.stability)
  })

  it('counts a miss and a later fix in one round as a miss', () => {
    const state = applyGrades(
      emptyProgress(),
      [
        { vocabId: 'hola', correct: false },
        { vocabId: 'hola', correct: true },
      ],
      '2026-11-04',
    )
    expect(state.cards.hola).toMatchObject({ lapses: 1, interval: 0, reps: 1 })
  })

  it('follows the FSRS memory model', () => {
    expect(retrievability(0, 5)).toBe(1)
    expect(retrievability(5, 5)).toBeCloseTo(0.9, 5)
    expect(intervalFor(10)).toBe(10)
    expect(intervalFor(10_000)).toBe(365)
    const start = firstMemory(true)
    const late = nextMemory(start, true, 10)
    const early = nextMemory(start, true, 1)
    expect(late.stability).toBeGreaterThan(early.stability)
    expect(nextMemory(start, false, 4).difficulty).toBeGreaterThan(start.difficulty)
  })

  it('keeps old review cards on the same schedule when it upgrades them', () => {
    const upgraded = sanitizeProgress({
      xp: 340,
      streak: 6,
      completedLessons: ['greetings-hello'],
      cards: {
        hola: { vocabId: 'hola', interval: 7, due: '2026-11-10', lapses: 1 },
        adios: { vocabId: 'adios', interval: 0, due: '2026-11-04', lapses: 2 },
      },
    })
    expect(upgraded.xp).toBe(340)
    expect(upgraded.streak).toBe(6)
    expect(upgraded.cards.hola).toMatchObject({ due: '2026-11-10', interval: 7, lapses: 1, stability: 7, last: '2026-11-03' })
    expect(upgraded.cards.adios).toMatchObject({ due: '2026-11-04', interval: 0, lapses: 2, last: '2026-11-04' })
    expect(upgraded.cards.adios!.difficulty).toBeGreaterThan(upgraded.cards.hola!.difficulty)
    expect(sanitizeProgress(JSON.parse(JSON.stringify(upgraded)))).toEqual(upgraded)
  })

  it('drops broken saved progress instead of crashing', () => {
    expect(sanitizeProgress(null).xp).toBe(0)
    expect(sanitizeProgress({ xp: 12, completedLessons: ['a', 3], cards: { hola: { due: '2026-01-01' } } }).xp).toBe(12)
  })
})

describe('exercise settling', () => {
  it('grades a typed answer and a skipped speak prompt', () => {
    const lesson = allLessons()[0]!
    const typed = lesson.exercises.find((exercise) => exercise.type === 'type')!
    expect(settleExercise(typed, { kind: 'type', value: 'GRACIAS' }).correct).toBe(true)
    const spoken = lesson.exercises.find((exercise) => exercise.type === 'speak')!
    const skipped = settleExercise(spoken, { kind: 'speak-skip' })
    expect(skipped.skipped).toBe(true)
    expect(skipped.heart).toBe(false)
    expect(skipped.grades).toEqual([])
    expect(draftReady({ kind: 'bank', values: [] })).toBe(false)
  })
})

describe('course', () => {
  it('is a path of short mixed lessons with valid answers', () => {
    const lessons = allLessons()
    expect(course.length).toBeGreaterThanOrEqual(5)
    expect(lessons.length).toBeGreaterThanOrEqual(10)
    const ids = new Set<string>()
    const types = new Set<string>()
    const used = new Set<string>()
    for (const lesson of lessons) {
      expect(lesson.exercises.length).toBeGreaterThanOrEqual(8)
      expect(lesson.exercises.length).toBeLessThanOrEqual(12)
      expect(ids.has(lesson.id)).toBe(false)
      ids.add(lesson.id)
      for (const exercise of lesson.exercises) {
        expect(ids.has(exercise.id)).toBe(false)
        ids.add(exercise.id)
        types.add(exercise.type)
        const vocabIds = exercise.type === 'match' ? exercise.pairs.map((pair) => pair.vocabId) : exercise.vocabIds
        expect(vocabIds.length).toBeGreaterThan(0)
        for (const vocabId of vocabIds) {
          expect(vocabById.has(vocabId), vocabId).toBe(true)
          used.add(vocabId)
        }
        if (exercise.type === 'choice' || exercise.type === 'listen') {
          expect(exercise.options).toContain(exercise.answer)
          expect(new Set(exercise.options).size).toBe(exercise.options.length)
        }
        if (exercise.type === 'bank') {
          for (const tile of exercise.answer) expect(exercise.tiles).toContain(tile)
        }
        if (exercise.type === 'match') expect(exercise.pairs).toHaveLength(4)
      }
    }
    expect([...types].sort()).toEqual(['bank', 'choice', 'conjugate', 'dictation', 'listen', 'match', 'read', 'speak', 'type'])
    expect(lessons.slice(0, 12).map((lesson) => lesson.id)).toEqual([
      'greetings-hello',
      'greetings-how',
      'numbers-1',
      'numbers-2',
      'food-drinks',
      'food-table',
      'family-members',
      'family-have',
      'travel-places',
      'travel-move',
      'daily-me',
      'daily-time',
    ])
    for (const entry of vocab) expect(used.has(entry.id), entry.id).toBe(true)
    expect(isLessonUnlocked(lessons[0]!.id, [])).toBe(true)
    expect(isLessonUnlocked(lessons[1]!.id, [])).toBe(false)
  })

  it('builds review exercises that include the answer', () => {
    const items = vocab.slice(0, 4)
    const exercises = buildReviewExercises(items, vocab, 7)
    expect(exercises).toHaveLength(4)
    for (const exercise of exercises) {
      if (exercise.type === 'choice' || exercise.type === 'listen') {
        expect(exercise.options).toContain(exercise.answer)
      }
      if (exercise.type === 'type') expect(exercise.answer.length).toBeGreaterThan(0)
      if (exercise.type === 'speak') expect(exercise.phrase.length).toBeGreaterThan(0)
    }
  })
})

describe('sentence review and lesson order', () => {
  it('gives sentence and verb exercises their own review card', () => {
    const lessons = allLessons()
    const bank = lessons.flatMap((lesson) => lesson.exercises).find((exercise) => exercise.type === 'bank')!
    const conj = lessons.flatMap((lesson) => lesson.exercises).find((exercise) => exercise.type === 'conjugate')!
    const choice = lessons.flatMap((lesson) => lesson.exercises).find((exercise) => exercise.type === 'choice')!
    expect(reviewKeyFor(bank)).toBe(exerciseKey(bank.id))
    expect(reviewKeyFor(conj)).toBe(exerciseKey(conj.id))
    expect(reviewKeyFor(choice)).toBeNull()

    const run = buildReviewRun([exerciseKey(bank.id), 'hola', exerciseKey('gone-from-course')], vocab, 7)
    expect(run).toHaveLength(2)
    expect(run.map((exercise) => exercise.id)).toContain(bank.id)
    expect(exerciseById.get(bank.id)).toBe(bank)
  })

  it('reorders each attempt but introduces every word before it is reused', () => {
    for (const lesson of allLessons().slice(0, 40)) {
      const orders = new Set<string>()
      for (const seed of [1, 2, 3, 4, 5]) {
        const order = orderForAttempt(lesson.exercises, seed)
        expect([...order].sort((a, b) => a.id.localeCompare(b.id))).toEqual(
          [...lesson.exercises].sort((a, b) => a.id.localeCompare(b.id)),
        )
        const firstUse = new Map<string, string>()
        for (const exercise of lesson.exercises) {
          for (const id of vocabIdsOf(exercise)) if (!firstUse.has(id)) firstUse.set(id, exercise.id)
        }
        const seen = new Set<string>()
        for (const exercise of order) {
          for (const id of vocabIdsOf(exercise)) {
            const intro = firstUse.get(id)!
            expect(intro === exercise.id || seen.has(intro)).toBe(true)
          }
          seen.add(exercise.id)
        }
        orders.add(order.map((exercise) => exercise.id).join())
      }
      expect(orders.size).toBeGreaterThan(1)
    }
  })
})

describe('speech', () => {
  it('prefers a Latin American voice over a Spain voice', () => {
    const voices = [{ lang: 'es-ES' }, { lang: 'en-US' }, { lang: 'es-US' }, { lang: 'es-MX' }]
    expect(pickSpanishVoice(voices)?.lang).toBe('es-MX')
    expect(pickSpanishVoice([{ lang: 'es-ES' }, { lang: 'es_AR' }])?.lang).toBe('es_AR')
    expect(pickSpanishVoice([{ lang: 'es-ES' }])?.lang).toBe('es-ES')
    expect(pickSpanishVoice([{ lang: 'en-GB' }])).toBeUndefined()
  })
})

describe('tap for meaning', () => {
  const index = buildHintIndex([
    { id: 'hola', es: 'hola', en: 'hello' },
    { id: 'como-estas', es: '¿Cómo estás?', en: 'How are you?' },
    { id: 'cafe', es: 'el café', en: 'coffee' },
    { id: 'tu', es: 'tú / usted', en: 'you' },
  ])

  it('marks known words and the longest known phrase', () => {
    const segments = segmentWithHints('Hola, ¿cómo estás? Quiero café.', index)
    const hinted = segments.filter((segment) => segment.hint).map((segment) => [segment.text, segment.hint!.en])
    expect(hinted).toEqual([
      ['Hola', 'hello'],
      ['cómo estás', 'How are you?'],
      ['café', 'coffee'],
    ])
    expect(segments.map((segment) => segment.text).join('')).toBe('Hola, ¿cómo estás? Quiero café.')
    expect(segmentWithHints('Usted', index).some((segment) => segment.hint)).toBe(false)
  })

  it('gives no hint when the hint would be the whole answer', () => {
    expect(segmentWithHints('¿Cómo estás?', index).some((segment) => segment.hint)).toBe(false)
    expect(segmentWithHints('Hola', index).some((segment) => segment.hint)).toBe(false)
    expect(segmentWithHints('Hola, tú', index).filter((segment) => segment.hint)).toHaveLength(2)
  })

  it('keeps words apart that differ only by an accent', () => {
    const accents = buildHintIndex([
      { id: 'si-yes', es: 'sí', en: 'yes' },
      { id: 'el-pronoun', es: 'él', en: 'he' },
      { id: 'te', es: 'té', en: 'tea' },
      { id: 'the', es: 'el', en: 'the' },
    ])
    const hinted = segmentWithHints('Si él quiere té, el té.', accents)
      .filter((segment) => segment.hint)
      .map((segment) => [segment.text, segment.hint!.en])
    expect(hinted).toEqual([
      ['él', 'he'],
      ['té', 'tea'],
      ['el', 'the'],
      ['té', 'tea'],
    ])
  })
})

