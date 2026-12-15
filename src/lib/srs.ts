/**
 * Spaced repetition on the FSRS model (Free Spaced Repetition Scheduler, v4.5 default
 * weights). Each card keeps a memory stability (days until recall drops to 90%) and a
 * difficulty (1–10). Answers here are pass/fail, so they map to FSRS "Good" and "Again".
 * Scheduling is by calendar day, like the rest of Camino's progress.
 */

export const DESIRED_RETENTION = 0.9
export const MAX_INTERVAL_DAYS = 365

const W = [
  0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246,
  1.587, 0.2272, 2.8755,
] as const
const DECAY = -0.5
const FACTOR = 19 / 81

type Rating = 1 | 3
const AGAIN: Rating = 1
const GOOD: Rating = 3

export type Memory = { stability: number; difficulty: number }

function w(index: number): number {
  return W[index] ?? 0
}

function clampDifficulty(value: number): number {
  return Math.min(10, Math.max(1, value))
}

function initialDifficulty(rating: number): number {
  return w(4) - (rating - 3) * w(5)
}

/** Chance of recall after `elapsedDays` for a card with this stability. */
export function retrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0
  return Math.pow(1 + (FACTOR * Math.max(0, elapsedDays)) / stability, DECAY)
}

/** Days until recall falls to the desired retention, at least one, at most a year. */
export function intervalFor(stability: number): number {
  const days = (stability / FACTOR) * (Math.pow(DESIRED_RETENTION, 1 / DECAY) - 1)
  return Math.min(MAX_INTERVAL_DAYS, Math.max(1, Math.round(days)))
}

/** Memory after the very first answer. */
export function firstMemory(correct: boolean): Memory {
  const rating = correct ? GOOD : AGAIN
  return { stability: w(rating - 1), difficulty: clampDifficulty(initialDifficulty(rating)) }
}

/** Memory after another answer, `elapsedDays` after the previous one. */
export function nextMemory(memory: Memory, correct: boolean, elapsedDays: number): Memory {
  const rating = correct ? GOOD : AGAIN
  const { stability, difficulty } = memory
  const recall = retrievability(elapsedDays, stability)
  const shifted = difficulty - w(6) * (rating - 3)
  const nextDifficulty = clampDifficulty(w(7) * initialDifficulty(4) + (1 - w(7)) * shifted)
  if (correct) {
    const growth =
      Math.exp(w(8)) * (11 - difficulty) * Math.pow(stability, -w(9)) * (Math.exp(w(10) * (1 - recall)) - 1)
    return { stability: stability * (growth + 1), difficulty: nextDifficulty }
  }
  const relearned =
    w(11) * Math.pow(difficulty, -w(12)) * (Math.pow(stability + 1, w(13)) - 1) * Math.exp(w(14) * (1 - recall))
  return { stability: Math.min(stability, Math.max(0.1, relearned)), difficulty: nextDifficulty }
}
