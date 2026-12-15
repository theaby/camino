import type { DictationExercise, Exercise, Lesson, Level } from './types'

/** Lessons stay short: a full lesson gets no extra item. */
const MAX_LESSON_LENGTH = 12
/** Short enough to hold in memory after one or two plays, long enough to be a sentence. */
const MIN_WORDS = 2
const MAX_WORDS = 8

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

/** A phrase the lesson already speaks aloud, with its English meaning. */
function sourceOf(exercise: Exercise): { phrase: string; translation: string; vocabIds: string[] } | null {
  if (exercise.type === 'speak') {
    return { phrase: exercise.phrase, translation: exercise.translation, vocabIds: exercise.vocabIds }
  }
  // A listen item with its own question has an answer to that question, not a translation.
  if (exercise.type === 'listen' && !exercise.question) {
    return { phrase: exercise.phrase, translation: exercise.answer, vocabIds: exercise.vocabIds }
  }
  return null
}

/**
 * One dictation per lesson: hear a sentence from the lesson and type it. It reuses a
 * phrase the lesson already teaches, so nothing new is introduced. Timed papers keep
 * their written set.
 */
export function dictationFor(lesson: Lesson): DictationExercise | null {
  if (typeof lesson.timedSeconds === 'number' && lesson.timedSeconds > 0) return null
  if (lesson.exercises.length >= MAX_LESSON_LENGTH) return null
  if (lesson.exercises.some((exercise) => exercise.type === 'dictation')) return null
  for (const exercise of lesson.exercises) {
    const source = sourceOf(exercise)
    if (!source) continue
    const words = wordCount(source.phrase)
    if (words < MIN_WORDS || words > MAX_WORDS) continue
    return {
      id: `${lesson.id}-dictation`,
      type: 'dictation',
      phrase: source.phrase,
      translation: source.translation,
      vocabIds: source.vocabIds,
    }
  }
  return null
}

export function withDictation(levels: Level[]): Level[] {
  return levels.map((level) => ({
    ...level,
    units: level.units.map((unit) => ({
      ...unit,
      lessons: unit.lessons.map((lesson) => {
        const dictation = dictationFor(lesson)
        return dictation ? { ...lesson, exercises: [...lesson.exercises, dictation] } : lesson
      }),
    })),
  }))
}
