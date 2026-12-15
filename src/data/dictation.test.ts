import { describe, expect, it } from 'vitest'
import { settleExercise } from '../lib/grade'
import { reviewKeyFor } from '../lib/review'
import { allLessons, exerciseById } from './catalog'
import { dictationFor } from './dictation'
import type { DictationExercise, Lesson } from './types'

const speak = (id: string, phrase: string) => ({ id, type: 'speak' as const, phrase, translation: `${phrase} (en)`, vocabIds: ['v'] })

function lesson(partial: Partial<Lesson>): Lesson {
  return { id: 'l1', title: 'L', summary: '', exercises: [], ...partial }
}

describe('dictation', () => {
  it('uses the first spoken sentence of two to eight words', () => {
    const made = dictationFor(lesson({ exercises: [speak('a', 'Hola'), speak('b', 'Me llamo Ana'), speak('c', 'Buenas noches')] }))
    expect(made).toMatchObject({ id: 'l1-dictation', type: 'dictation', phrase: 'Me llamo Ana', translation: 'Me llamo Ana (en)' })
  })

  it('leaves timed papers and lessons without spoken sentences alone', () => {
    expect(dictationFor(lesson({ timedSeconds: 600, exercises: [speak('b', 'Me llamo Ana')] }))).toBeNull()
    expect(dictationFor(lesson({ exercises: [speak('a', 'Hola')] }))).toBeNull()
    const question = { id: 'q', type: 'listen' as const, phrase: 'El tren sale a las seis', options: ['6', '7'], answer: '6', vocabIds: [], question: 'When?' }
    expect(dictationFor(lesson({ exercises: [question] }))).toBeNull()
  })

  it('is in most lessons, with unique ids the review can find', () => {
    const lessons = allLessons()
    const withOne = lessons.filter((entry) => entry.exercises.some((exercise) => exercise.type === 'dictation'))
    expect(withOne.length).toBeGreaterThan(lessons.length / 2)
    for (const entry of withOne) {
      const item = entry.exercises.find((exercise) => exercise.type === 'dictation')!
      expect(exerciseById.get(item.id)).toBe(item)
      expect(reviewKeyFor(item)).toBe(`ex:${item.id}`)
    }
  })

  it('ignores case and punctuation, flags a missing accent, and needs ñ', () => {
    const item: DictationExercise = { id: 'd', type: 'dictation', phrase: '¿Cómo te llamas, señora?', translation: 'What is your name, ma’am?', vocabIds: ['v'] }
    expect(settleExercise(item, { kind: 'dictation', value: 'cómo te llamas señora' })).toMatchObject({ correct: true })
    const loose = settleExercise(item, { kind: 'dictation', value: 'Como te llamas senora' })
    expect(loose.correct).toBe(false)
    const accent = settleExercise(item, { kind: 'dictation', value: 'como te llamas señora' })
    expect(accent.correct).toBe(true)
    expect(accent.note).toMatch(/accent/)
    expect(settleExercise(item, { kind: 'dictation', value: 'como se llama' }).correct).toBe(false)
    expect(accent.line).toContain('What is your name')
  })
})

describe('dictation and lesson length', () => {
  it('skips a lesson that is already full', () => {
    const full = lesson({ exercises: Array.from({ length: 12 }, (_, index) => speak(`s${index}`, 'Me llamo Ana')) })
    expect(dictationFor(full)).toBeNull()
  })
})
