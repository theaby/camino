import { useLayoutEffect, useMemo, useRef, useState } from 'react'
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

const LEADING = /[¿¡“"«(]+$/
const TRAILING = /^[?!.,;:…”"»)]+/
/** Space kept between the bubble and the edge of the screen. */
const EDGE = 8

/** A meaning bubble, moved sideways so it stays on screen near the edges. */
function HintBubble({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [shift, setShift] = useState(0)
  useLayoutEffect(() => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return
    const width = document.documentElement.clientWidth
    if (box.left < EDGE) setShift(EDGE - box.left)
    else if (box.right > width - EDGE) setShift(width - EDGE - box.right)
  }, [])
  return (
    <span ref={ref} className="hint-bubble" role="status" lang="en" style={{ '--hint-shift': `${shift}px` } as React.CSSProperties}>
      {text}
    </span>
  )
}

/** Spanish text where known words and phrases can be tapped for their English meaning. */
export function HintText({ text, vocabIds = [] }: Props) {
  const key = vocabIds.join(',')
  // Keyed on the ids, not the array, so a re-render with the same words reuses the index.
  const index = useMemo(() => indexFor(key ? key.split(',') : []), [key])
  const segments = useMemo(() => {
    // Opening marks like ¿ and closing marks like ! travel with their word, so a line
    // never breaks between them.
    const parts = segmentWithHints(text, index).map((segment) => ({ ...segment, lead: '', tail: '' }))
    parts.forEach((part, position) => {
      if (!part.hint) return
      const before = parts[position - 1]
      const after = parts[position + 1]
      const lead = before && !before.hint ? LEADING.exec(before.text)?.[0] : undefined
      if (before && lead) {
        before.text = before.text.slice(0, -lead.length)
        part.lead = lead
      }
      const tail = after && !after.hint ? TRAILING.exec(after.text)?.[0] : undefined
      if (after && tail) {
        after.text = after.text.slice(tail.length)
        part.tail = tail
      }
    })
    return parts
  }, [text, index])
  const [open, setOpen] = useState<number | null>(null)

  return (
    <>
      {segments.map((segment, position) =>
        segment.hint ? (
          <span key={position} className="hint-word">
            {segment.lead}
            <button
              type="button"
              className="hint-trigger"
              aria-expanded={open === position}
              aria-label={`${segment.text}: show meaning`}
              onClick={() => setOpen((current) => (current === position ? null : position))}
            >
              {segment.text}
            </button>
            {segment.tail}
            {open === position ? <HintBubble text={segment.hint.en} /> : null}
          </span>
        ) : segment.text ? (
          <span key={position}>{segment.text}</span>
        ) : null,
      )}
    </>
  )
}
