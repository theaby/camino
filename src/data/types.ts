export type Direction = 'en-es' | 'es-en'

export type Vocab = {
  id: string
  es: string
  en: string
}

export type ChoiceExercise = {
  id: string
  type: 'choice'
  direction: Direction
  prompt: string
  options: string[]
  answer: string
  vocabIds: string[]
  tip?: string
}

export type BankExercise = {
  id: string
  type: 'bank'
  prompt: string
  tiles: string[]
  answer: string[]
  vocabIds: string[]
  tip?: string
}

export type TypeExercise = {
  id: string
  type: 'type'
  direction: Direction
  prompt: string
  answer: string
  accept?: string[]
  vocabIds: string[]
  tip?: string
}

export type MatchPair = {
  es: string
  en: string
  vocabId: string
}

export type MatchExercise = {
  id: string
  type: 'match'
  prompt: string
  pairs: MatchPair[]
  tip?: string
}

export type ListenExercise = {
  id: string
  type: 'listen'
  phrase: string
  options: string[]
  answer: string
  vocabIds: string[]
  tip?: string
  /** DELE-style task label, e.g. "Audición · Mensaje". */
  task?: string
  /** Specific question. When set, it replaces "What does this mean?" */
  question?: string
  questionLang?: 'en' | 'es'
}

export type SpeakExercise = {
  id: string
  type: 'speak'
  phrase: string
  translation: string
  vocabIds: string[]
  tip?: string
}

/** Hear a Spanish sentence and type it. */
export type DictationExercise = {
  id: string
  type: 'dictation'
  phrase: string
  /** English meaning, shown after checking. */
  translation: string
  vocabIds: string[]
  tip?: string
}

export type ReadExercise = {
  id: string
  type: 'read'
  passage: string
  question: string
  questionLang?: 'en' | 'es'
  options: string[]
  answer: string
  vocabIds: string[]
  tip?: string
  /** DELE-style task label, e.g. "Lectura · Cartel". */
  task?: string
}

export type ConjugateExercise = {
  id: string
  type: 'conjugate'
  prompt: string
  answer: string
  accept?: string[]
  vocabIds: string[]
  tip?: string
}

export type Exercise =
  | ChoiceExercise
  | BankExercise
  | TypeExercise
  | MatchExercise
  | ListenExercise
  | SpeakExercise
  | ReadExercise
  | ConjugateExercise
  | DictationExercise

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
export type CefrLevel = (typeof CEFR_LEVELS)[number]

export type Level = {
  id: CefrLevel
  title: string
  canDo: string
  units: Unit[]
}

export type Lesson = {
  id: string
  title: string
  summary: string
  exercises: Exercise[]
  /** Countdown for timed DELE-style mocks. Omit for normal lessons. */
  timedSeconds?: number
}

export type Unit = {
  id: string
  title: string
  description: string
  accent: string
  lessons: Lesson[]
  /**
   * Optional units do not block the required unlock chain or level completion.
   * They unlock after the previous required lesson and stay skippable.
   */
  optional?: boolean
}
