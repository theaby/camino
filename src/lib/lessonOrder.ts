import type { Exercise } from '../data/types'
import { vocabIdsOf } from './grade'
import { mulberry32 } from './shuffle'

/** How far ahead of its written position an exercise may move. Small, so lesson flow survives. */
const WINDOW = 3

/**
 * A fresh order for each attempt. The first exercise that uses a word always comes before
 * every other exercise with that word, so new words are still introduced before they are
 * tested. Among the exercises that are free to go next, one of the earliest few is picked
 * at random.
 */
export function orderForAttempt(exercises: readonly Exercise[], seed: number): Exercise[] {
  const introducedBy = new Map<string, number>()
  const needs = exercises.map((exercise, index) => {
    const before = new Set<number>()
    for (const id of vocabIdsOf(exercise)) {
      const first = introducedBy.get(id)
      if (first === undefined) introducedBy.set(id, index)
      else if (first !== index) before.add(first)
    }
    return before
  })

  const rng = mulberry32(seed || 1)
  const placed = new Set<number>()
  const order: Exercise[] = []
  while (order.length < exercises.length) {
    const ready: number[] = []
    for (let index = 0; index < exercises.length && ready.length < WINDOW; index++) {
      if (placed.has(index)) continue
      if ([...needs[index]!].every((first) => placed.has(first))) ready.push(index)
    }
    const pick = ready[Math.floor(rng() * ready.length)]!
    placed.add(pick)
    order.push(exercises[pick]!)
  }
  return order
}

/** A new seed for each attempt, so retries do not repeat the same order or options. */
export function attemptSeed(): number {
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    return crypto.getRandomValues(new Uint32Array(1))[0]! || 1
  }
  return Math.floor(Math.random() * 0xffffffff) || 1
}
