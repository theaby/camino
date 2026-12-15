import { useMemo, useState } from 'react'
import { vocab, vocabForIds } from '../data/catalog'
import { buildHintIndex, segmentWithHints, type HintIndex } from '../lib/hints'

let courseIndex: HintIndex | null = null

function indexFor(vocabIds: readonly string[]): HintIndex {
  if (vocabIds.length === 0) {
    courseIndex ??= buildHintIndex(vocab)
    return courseIndex
  }
  return buildHintIndex(vocabForIds(vocabIds), vocab)
}

type Props = {
  text: string
  /** The exercise's own words. Their glosses win over other course entries. */
  vocabIds?: readonly string[]
}

/** Spanish text where known words and phrases can be tapped for their English meaning. */
export function HintText({ text, vocabIds = [] }: Props) {
  const key = vocabIds.join(',')
  // Keyed on the ids, not the array, so a re-render with the same words reuses the index.
  const index = useMemo(() => indexFor(key ? key.split(',') : []), [key])
  const segments = useMemo(() => segmentWithHints(text, index), [text, index])
  const [open, setOpen] = useState<number | null>(null)

  return (
    <>
      {segments.map((segment, position) =>
        segment.hint ? (
          <span key={position} className="hint-word">
            <button
              type="button"
              className="hint-trigger"
              aria-expanded={open === position}
              aria-label={`${segment.text}: show meaning`}
              onClick={() => setOpen((current) => (current === position ? null : position))}
            >
              {segment.text}
            </button>
            {open === position ? (
              <span className="hint-bubble" role="status" lang="en">
                {segment.hint.en}
              </span>
            ) : null}
          </span>
        ) : (
          <span key={position}>{segment.text}</span>
        ),
      )}
    </>
  )
}
