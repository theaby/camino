import { exerciseById, vocabById } from '../data/catalog'
import type { Exercise, Vocab } from '../data/types'
import { dueItemKeys, exerciseIdOf, exerciseKey, isExerciseKey, practiceItemKeys, type Progress } from './progress'
import { mulberry32, shuffle } from './shuffle'

/**
 * Sentence and grammar exercises get a review card of their own, so whole sentences and
 * verb forms come back, not just single words: word banks, conjugations, and typed sentences.
 */
export function reviewKeyFor(exercise: Exercise): string | null {
  if (!exerciseById.has(exercise.id)) return null
  if (exercise.type === 'bank' || exercise.type === 'conjugate' || exercise.type === 'dictation') {
    return exerciseKey(exercise.id)
  }
  if (exercise.type === 'type' && /\s/.test(exercise.answer.trim())) return exerciseKey(exercise.id)
  return null
}

/** True when the course still has the word or exercise a card points to. */
export function isReviewable(key: string): boolean {
  return isExerciseKey(key) ? exerciseById.has(exerciseIdOf(key)) : vocabById.has(key)
}

export function dueReviewKeys(progress: Progress, today: string): string[] {
  return dueItemKeys(progress, today).filter(isReviewable)
}

export function practiceReviewKeys(progress: Progress, limit = 8): string[] {
  const cards = Object.fromEntries(Object.entries(progress.cards).filter(([key]) => isReviewable(key)))
  return practiceItemKeys({ ...progress, cards }, limit)
}

/** One review round: word drills for vocabulary cards, the original exercise for sentence cards. */
export function buildReviewRun(keys: readonly string[], pool: readonly Vocab[], seed: number): Exercise[] {
  const words: Vocab[] = []
  const items: Exercise[] = []
  for (const key of keys) {
    if (isExerciseKey(key)) {
      const exercise = exerciseById.get(exerciseIdOf(key))
      if (exercise) items.push(exercise)
    } else {
      const entry = vocabById.get(key)
      if (entry) words.push(entry)
    }
  }
  return shuffle([...buildReviewExercises(words, pool, seed), ...items], seed ^ 0x9e3779b9)
}

function takeOthers(item: Vocab, pool: readonly Vocab[], count: number, rng: () => number): Vocab[] {
  const others = pool.filter((entry) => entry.id !== item.id && entry.en !== item.en && entry.es !== item.es)
  const order = shuffle(others, Math.floor(rng() * 1_000_000_000))
  const picked: Vocab[] = []
  const seen = new Set<string>()
  for (const entry of order) {
    const key = entry.en.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    picked.push(entry)
    if (picked.length === count) break
  }
  return picked
}

export function buildReviewExercises(
  items: readonly Vocab[],
  pool: readonly Vocab[],
  seed: number,
): Exercise[] {
  const rng = mulberry32(seed || 1)
  return items.map((item, index) => {
    const kind = index % 4
    const distractors = takeOthers(item, pool, 3, rng)
    if (kind === 0) {
      const options = shuffle(
        [item.en, ...distractors.map((entry) => entry.en)],
        Math.floor(rng() * 1_000_000_000),
      )
      return {
        id: `review-${item.id}-listen`,
        type: 'listen' as const,
        phrase: item.es,
        options,
        answer: item.en,
        vocabIds: [item.id],
      }
    }
    if (kind === 1) {
      const options = shuffle(
        [item.es, ...distractors.map((entry) => entry.es)],
        Math.floor(rng() * 1_000_000_000),
      )
      return {
        id: `review-${item.id}-choice`,
        type: 'choice' as const,
        direction: 'en-es' as const,
        prompt: item.en,
        options,
        answer: item.es,
        vocabIds: [item.id],
      }
    }
    if (kind === 2) {
      return {
        id: `review-${item.id}-type`,
        type: 'type' as const,
        direction: 'en-es' as const,
        prompt: item.en,
        answer: item.es,
        vocabIds: [item.id],
      }
    }
    return {
      id: `review-${item.id}-speak`,
      type: 'speak' as const,
      phrase: item.es,
      translation: item.en,
      vocabIds: [item.id],
    }
  })
}
