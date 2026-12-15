import { describe, expect, it } from 'vitest'
import { isLessonUnlocked, lessonIdsBefore, requiredLessons, requiredLessonsInLevel } from './catalog'
import { grantLessons } from '../lib/progress'
import { emptyProgress } from '../lib/progress'
import {
  drawItems,
  itemsForLevel,
  placementItems,
  PLACEMENT_PER_LEVEL,
  quizCleared,
  startingLevel,
  TEST_OUT_COUNT,
  testOutCleared,
  testOutItems,
} from './placement'
import { CEFR_LEVELS } from './types'
import { implausibleOptions, validateCourse } from './validateCourse'

function answersFor(pattern: (level: string) => boolean): Record<string, string> {
  const answers: Record<string, string> = {}
  for (const item of placementItems) {
    answers[item.id] = pattern(item.level) ? item.answer : item.options.find((option) => option !== item.answer) ?? ''
  }
  return answers
}

describe('placement', () => {
  it('keeps a learner at A1 when the basics are missed', () => {
    expect(startingLevel(answersFor(() => false))).toBe('A1')
    expect(lessonIdsBefore('A1')).toEqual([])
  })

  it('skips A1 when only A1 items are right', () => {
    expect(startingLevel(answersFor((level) => level === 'A1'))).toBe('A2')
    const progress = grantLessons(emptyProgress(), lessonIdsBefore('A2'))
    expect(progress.xp).toBe(0)
    expect(progress.completedLessons).toEqual(requiredLessonsInLevel('A1').map((lesson) => lesson.id))
    expect(progress.completedLessons).toContain('greetings-hello')
    expect(progress.completedLessons).not.toContain('a2-pret-ar')
    expect(progress.completedLessons).not.toContain('a1-min-pairs-r')
  })

  it('keeps optional polish units off the required unlock chain', () => {
    const required = requiredLessons()
    const lastA1Required = requiredLessonsInLevel('A1').at(-1)!
    const firstA2 = requiredLessonsInLevel('A2')[0]!
    expect(isLessonUnlocked(firstA2.id, [lastA1Required.id])).toBe(true)
    expect(isLessonUnlocked('a1-min-pairs-r', [lastA1Required.id])).toBe(true)
    expect(isLessonUnlocked('a1-min-pairs-n', [lastA1Required.id])).toBe(false)
    expect(required.some((lesson) => lesson.id === 'a1-min-pairs-r')).toBe(false)
    expect(required.some((lesson) => lesson.id.startsWith('b1-mock-'))).toBe(false)
  })

  it('does not skip a missed foundation just because a later level was right', () => {
    expect(startingLevel(answersFor((level) => level === 'C1'))).toBe('A1')
  })

  it('starts B1 after A1 and A2, and C2 after every earlier level', () => {
    expect(startingLevel(answersFor((level) => level === 'A1' || level === 'A2'))).toBe('B1')
    expect(startingLevel(answersFor((level) => level !== 'C1' && level !== 'C2'))).toBe('C1')
    expect(startingLevel(answersFor((level) => level !== 'C2'))).toBe('C2')
    expect(startingLevel(answersFor(() => true))).toBe('C2')
  })

  it('keeps two thirds for a placement level', () => {
    const items = itemsForLevel(placementItems, 'B1').slice(0, 6)
    const right = Object.fromEntries(items.map((item) => [item.id, item.answer]))
    const wrong = (item: (typeof items)[number]) => item.options.find((option) => option !== item.answer) ?? ''
    expect(quizCleared(items, right)).toBe(true)
    expect(quizCleared(items, { ...right, [items[0]!.id]: wrong(items[0]!), [items[1]!.id]: wrong(items[1]!) })).toBe(true)
    const three = { ...right, [items[0]!.id]: wrong(items[0]!), [items[1]!.id]: wrong(items[1]!), [items[2]!.id]: wrong(items[2]!) }
    expect(quizCleared(items, three)).toBe(false)
  })

  it('needs eight of ten to test out of a level', () => {
    const items = drawItems(itemsForLevel(testOutItems, 'B1'), TEST_OUT_COUNT, 42)
    expect(items).toHaveLength(10)
    const right = Object.fromEntries(items.map((item) => [item.id, item.answer]))
    const wrong = (item: (typeof items)[number]) => item.options.find((option) => option !== item.answer) ?? ''
    expect(testOutCleared(items, right)).toBe(true)
    const missTwo = { ...right, [items[0]!.id]: wrong(items[0]!), [items[1]!.id]: wrong(items[1]!) }
    expect(testOutCleared(items, missTwo)).toBe(true)
    expect(testOutCleared(items, { ...missTwo, [items[2]!.id]: wrong(items[2]!) })).toBe(false)
  })

  it('draws a different set each run from a bank twice the size', () => {
    for (const level of CEFR_LEVELS) {
      expect(itemsForLevel(placementItems, level).length).toBeGreaterThanOrEqual(PLACEMENT_PER_LEVEL * 2)
      expect(itemsForLevel(testOutItems, level).length).toBeGreaterThan(TEST_OUT_COUNT)
    }
    const runs = [1, 2, 3, 4].map((seed) => drawItems(placementItems, PLACEMENT_PER_LEVEL, seed))
    for (const run of runs) {
      expect(run).toHaveLength(PLACEMENT_PER_LEVEL * CEFR_LEVELS.length)
      for (const level of CEFR_LEVELS) expect(itemsForLevel(run, level)).toHaveLength(PLACEMENT_PER_LEVEL)
    }
    expect(new Set(runs.map((run) => run.map((item) => item.id).join())).size).toBeGreaterThan(1)
  })

  it('has well-formed check items', () => {
    const all = [...placementItems, ...testOutItems]
    expect(new Set(all.map((item) => item.id)).size).toBe(all.length)
    for (const item of all) {
      expect(item.options, item.id).toContain(item.answer)
      expect(new Set(item.options).size, item.id).toBe(item.options.length)
      expect(item.options.length, item.id).toBe(4)
      expect(item.id.includes(`-${item.level.toLowerCase()}-`), item.id).toBe(true)
    }
  })

  it('includes deep-A1 notions in placement and test-out banks', () => {
    const placeA1 = itemsForLevel(placementItems, 'A1')
    const outA1 = itemsForLevel(testOutItems, 'A1')
    expect(placeA1.some((item) => item.answer.includes('duele') || item.answer.includes('hay'))).toBe(true)
    expect(outA1.map((item) => item.answer)).toEqual(
      expect.arrayContaining(['cocina', 'Llevo una camisa', 'quince', 'Mi dirección es…']),
    )
  })

  it('includes deep-A2 commands and pronouns in placement and test-out banks', () => {
    const placeA2 = itemsForLevel(placementItems, 'A2')
    const outA2 = itemsForLevel(testOutItems, 'A2')
    expect(placeA2.map((item) => item.answer)).toEqual(expect.arrayContaining(['¡No vayas!', 'Se lo doy']))
    expect(outA2.map((item) => item.answer)).toEqual(expect.arrayContaining(['Ven', 'Me das', 'fútbol']))
  })

  it('includes deep-B1 advice and reported speech in placement and test-out banks', () => {
    const placeB1 = itemsForLevel(placementItems, 'B1')
    const outB1 = itemsForLevel(testOutItems, 'B1')
    expect(placeB1.map((item) => item.answer)).toEqual(
      expect.arrayContaining(['Deberías descansar', 'Dijo que llegaría tarde']),
    )
    expect(outB1.map((item) => item.answer)).toEqual(
      expect.arrayContaining(['te recomiendo', 'por eso', 'equipaje']),
    )
  })

  it('includes deep-B2 emotion/cuando and deep-C1 condition/register in placement and test-out banks', () => {
    const placeB2 = itemsForLevel(placementItems, 'B2')
    const outB2 = itemsForLevel(testOutItems, 'B2')
    const placeC1 = itemsForLevel(placementItems, 'C1')
    const outC1 = itemsForLevel(testOutItems, 'C1')
    expect(placeB2.map((item) => item.answer)).toEqual(
      expect.arrayContaining(['Me alegra que vengas', 'Cuando llegues, llámame']),
    )
    expect(outB2.map((item) => item.answer)).toEqual(
      expect.arrayContaining(['lo que', 'es decir', 'en cuanto']),
    )
    expect(placeC1.map((item) => item.answer)).toEqual(
      expect.arrayContaining(['con tal de que', 'como si fuera experto']),
    )
    expect(outC1.map((item) => item.answer)).toEqual(
      expect.arrayContaining(['por más que', 'por consiguiente', 'Quería que vinieras']),
    )
  })

  it('includes C2 cohesion, hedge, idiom, and genre items in placement and test-out banks', () => {
    const placeC2 = itemsForLevel(placementItems, 'C2')
    const outC2 = itemsForLevel(testOutItems, 'C2')
    expect(placeC2.map((item) => item.answer)).toEqual(
      expect.arrayContaining(['cabría decir', 'dar en el clavo', 'lo cual', 'matizar']),
    )
    expect(outC2.map((item) => item.answer)).toEqual(
      expect.arrayContaining(['cohesión', 'en cierta medida', 'resumen', 'habrá hecho']),
    )
  })
})

describe('course validation', () => {
  it('accepts the full path', () => {
    expect(validateCourse()).toEqual([])
  })

  it('flags wrong options that give the answer away', () => {
    const flagged = implausibleOptions({
      id: 'x',
      type: 'listen',
      phrase: 'Dicho planteamiento exige claridad',
      answer: 'The aforementioned approach requires clarity',
      options: ['The aforementioned approach requires clarity', 'Clarity is banned', 'Tone is rent', 'The approach lacks clarity'],
      vocabIds: ['dicho'],
    })
    expect(flagged).toEqual(['Clarity is banned', 'Tone is rent'])
    expect(
      implausibleOptions({ id: 'y', type: 'choice', direction: 'en-es', prompt: 'he/she says that', answer: 'dice que', options: ['dice que', 'dijo que ayer solo', 'dudo que'], vocabIds: ['d'] }),
    ).toEqual(['dijo que ayer solo'])
  })
})
