import { useEffect, useRef, useState } from 'react'
import type { Story, StoryLine } from '../data/stories'
import { playCue } from '../lib/sound'
import { shuffle, hashSeed } from '../lib/shuffle'
import { speakSpanish, stopSpeaking } from '../lib/speech'
import { CAST } from './characters/cast'
import { Eagle } from './characters/Eagle'
import { Person } from './characters/Person'
import { HintText } from './HintText'

export type StoryReward = { xpGained: number; streak: number }

type Props = {
  story: Story
  sound: boolean
  seed: number
  preview: () => StoryReward
  onComplete: () => void
  onExit: () => void
}

/** Rough speaking time, for devices without speech, so the mouth still moves. */
function talkMs(text: string): number {
  return Math.min(5000, 400 + text.length * 55)
}

function Speaker({ line, talking }: { line: StoryLine; talking: boolean }) {
  if (line.speaker === 'narrator') return null
  const member = CAST[line.speaker]
  const mood = talking ? 'talk' : 'idle'
  return (
    <span className="story-avatar" aria-hidden="true">
      {member.look ? <Person look={member.look} size={58} mood={mood} /> : <Eagle size={58} mood={mood} />}
    </span>
  )
}

/**
 * One story, revealed a step at a time. Lines are read aloud in the speaker's voice and
 * can be tapped word by word; questions must be answered before the story goes on.
 */
export function StoryPlayer({ story, sound, seed, preview, onComplete, onExit }: Props) {
  const [reached, setReached] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [english, setEnglish] = useState<Set<number>>(new Set())
  const [talking, setTalking] = useState<number | null>(null)
  const [reward, setReward] = useState<StoryReward | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const steps = story.steps
  const current = steps[reached]!

  function say(index: number) {
    const step = steps[index]
    if (step?.kind !== 'line') return
    const voice = step.speaker === 'narrator' ? { pitch: 1, rate: 0.9 } : CAST[step.speaker].voice
    setTalking(index)
    let done = false
    const stop = () => {
      if (done) return
      done = true
      setTalking((value) => (value === index ? null : value))
    }
    speakSpanish(step.es, voice, stop)
    window.setTimeout(stop, talkMs(step.es))
  }

  useEffect(() => {
    if (sound && current.kind === 'line') say(reached)
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    // Only a newly revealed step speaks, so this runs on `reached` alone. Replays come from Play.
  }, [reached])

  useEffect(() => () => stopSpeaking(), [])

  const blocked = current.kind === 'question' && answers[reached] === undefined
  const last = reached === steps.length - 1

  function next() {
    if (blocked) return
    if (last) {
      stopSpeaking()
      setReward(preview())
      onComplete()
      if (sound) playCue('done')
      return
    }
    setReached((value) => value + 1)
  }

  function answer(index: number, option: string) {
    if (answers[index] !== undefined) return
    const step = steps[index]
    setAnswers((current) => ({ ...current, [index]: option }))
    if (sound && step?.kind === 'question') playCue(option === step.answer ? 'ok' : 'no')
  }

  if (reward) {
    const right = steps.filter((step, index) => step.kind === 'question' && answers[index] === step.answer).length
    const total = steps.filter((step) => step.kind === 'question').length
    return (
      <section className="session">
        <div className="session-body">
          <div className="session-body-inner summary">
            <Eagle className="summary-cami" size={132} mood="cheer" label="Cami is cheering" />
            <p className="kicker">{story.titleEn}</p>
            <h1 lang="es">¡Terminaste!</h1>
            <p className="summary-xp">+{reward.xpGained} XP</p>
            <p>
              {right} of {total} questions right. {reward.streak > 0 ? `${reward.streak} day streak.` : ''}
            </p>
            <div className="summary-actions">
              <button type="button" className="btn-primary" onClick={onExit}>
                Back to stories
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="session story-player">
      <header className="session-bar">
        <div className="session-bar-inner">
          <button type="button" className="icon-button" onClick={onExit} aria-label="Leave story">
            ×
          </button>
          <div
            className="bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={steps.length}
            aria-valuenow={reached + 1}
            aria-label={`${story.title}, step ${reached + 1} of ${steps.length}`}
          >
            <span style={{ width: `${((reached + 1) / steps.length) * 100}%` }} />
          </div>
        </div>
      </header>
      <div className="session-body">
        <div className="session-body-inner story-body">
          <p className="kicker">{story.setting}</p>
          <h1 className="story-heading" lang="es">
            {story.title}
          </h1>
          {steps.slice(0, reached + 1).map((step, index) =>
            step.kind === 'line' ? (
              <div key={index} className="story-line" data-speaker={step.speaker}>
                <Speaker line={step} talking={talking === index} />
                <div className="story-bubble">
                  {step.speaker !== 'narrator' ? <p className="story-name">{CAST[step.speaker].name}</p> : null}
                  <p className="story-es" lang="es">
                    <HintText text={step.es} />
                  </p>
                  {english.has(index) ? <p className="story-en">{step.en}</p> : null}
                  <div className="story-tools">
                    <button type="button" className="text-button" onClick={() => say(index)}>
                      Play
                    </button>
                    <button
                      type="button"
                      className="text-button"
                      aria-pressed={english.has(index)}
                      onClick={() =>
                        setEnglish((current) => {
                          const copy = new Set(current)
                          if (copy.has(index)) copy.delete(index)
                          else copy.add(index)
                          return copy
                        })
                      }
                    >
                      {english.has(index) ? 'Hide English' : 'English'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div key={index} className="story-question">
                <p className="story-prompt">{step.prompt}</p>
                <div className="options" role="group" aria-label="Answers">
                  {shuffle(step.options, hashSeed(`${story.id}:${index}:${seed}`)).map((option) => {
                    const chosen = answers[index]
                    const settled = chosen !== undefined
                    return (
                      <button
                        key={option}
                        type="button"
                        className="option"
                        aria-pressed={chosen === option}
                        data-correct={settled && option === step.answer ? 'true' : 'false'}
                        data-wrong={settled && chosen === option && option !== step.answer ? 'true' : 'false'}
                        disabled={settled}
                        onClick={() => answer(index, option)}
                      >
                        {option}
                      </button>
                    )
                  })}
                </div>
              </div>
            ),
          )}
          <div ref={endRef} />
        </div>
      </div>
      <footer className="session-footer" data-result="idle">
        <div className="session-footer-inner">
          <p className="footer-hint">
            {blocked ? 'Answer to keep reading.' : 'Tap a word for its meaning, or English for the whole line.'}
          </p>
          <button type="button" className="btn-primary" disabled={blocked} onClick={next}>
            {last ? 'Finish' : 'Continue'}
          </button>
        </div>
      </footer>
    </section>
  )
}
