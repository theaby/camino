import type { Vocab } from '../data/types'
import { foldMarks } from './text'

/** Accents stay: si and sí, el and él, te and té are different words. */
function hintKey(text: string): string {
  return foldMarks(text.normalize('NFC'))
}

export type Hint = { es: string; en: string }
export type Segment = { text: string; hint?: Hint }

/** Longest phrase, in words, that a hint can cover. */
const MAX_WORDS = 4
const ARTICLES = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas'])

export type HintIndex = Map<string, Hint>

function keysFor(es: string): string[] {
  const keys = new Set<string>()
  for (const part of es.split(/\s*\/\s*/)) {
    const key = hintKey(part.replace(/\(.*?\)/g, ' '))
    if (!key) continue
    keys.add(key)
    const [first, ...rest] = key.split(' ')
    if (first && ARTICLES.has(first) && rest.length > 0) keys.add(rest.join(' '))
  }
  return [...keys]
}

/**
 * Spanish forms to English glosses. Entries listed first win a clash, so pass the
 * exercise's own vocabulary before the whole course.
 */
export function buildHintIndex(...lists: readonly (readonly Vocab[])[]): HintIndex {
  const index: HintIndex = new Map()
  for (const list of lists) {
    for (const entry of list) {
      for (const key of keysFor(entry.es)) {
        if (!index.has(key)) index.set(key, { es: entry.es, en: entry.en })
      }
    }
  }
  return index
}

type Token = { text: string; word: boolean }

function tokenize(text: string): Token[] {
  return text
    .split(/(\p{L}+)/u)
    .filter((part) => part.length > 0)
    .map((part) => ({ text: part, word: /^\p{L}+$/u.test(part) }))
}

/**
 * Split text into plain runs and tappable phrases. A phrase is the longest run of up to
 * MAX_WORDS words, separated only by spaces, that the index knows. When one phrase is the
 * whole text, it gets no hint: the hint would be the answer.
 */
export function segmentWithHints(text: string, index: HintIndex): Segment[] {
  const tokens = tokenize(text)
  const wordCount = tokens.filter((token) => token.word).length
  const segments: Segment[] = []
  let plain = ''
  const flush = () => {
    if (plain) segments.push({ text: plain })
    plain = ''
  }

  for (let i = 0; i < tokens.length; ) {
    const token = tokens[i]!
    if (!token.word) {
      plain += token.text
      i++
      continue
    }
    let found: { end: number; hint: Hint; words: number } | null = null
    const words: string[] = []
    for (let j = i; j < tokens.length && words.length < MAX_WORDS; j += 2) {
      const current = tokens[j]
      if (!current?.word) break
      words.push(current.text)
      const hint = index.get(hintKey(words.join(' ')))
      if (hint) found = { end: j, hint, words: words.length }
      const gap = tokens[j + 1]
      if (!gap || !/^\s+$/.test(gap.text)) break
    }
    if (found && found.words < wordCount) {
      flush()
      segments.push({
        text: tokens
          .slice(i, found.end + 1)
          .map((part) => part.text)
          .join(''),
        hint: found.hint,
      })
      i = found.end + 1
    } else {
      plain += token.text
      i++
    }
  }
  flush()
  return segments
}
