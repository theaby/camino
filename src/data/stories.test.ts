import { describe, expect, it } from 'vitest'
import { CAST } from '../components/characters/cast'
import { guestContribution, mergeAccount } from '../lib/account'
import { applyStoryResult, emptyProgress, sanitizeProgress, XP_STORY, XP_STORY_REPLAY } from '../lib/progress'
import { lessonById } from './catalog'
import { isStoryUnlocked, stories, storyById } from './stories'

describe('stories', () => {
  it('have unique ids, real unlocking lessons, and known speakers', () => {
    expect(new Set(stories.map((story) => story.id)).size).toBe(stories.length)
    for (const story of stories) {
      expect(lessonById(story.unlockAfter), `${story.id} unlockAfter`).toBeDefined()
      for (const step of story.steps) {
        if (step.kind !== 'line' || step.speaker === 'narrator') continue
        expect(CAST[step.speaker], `${story.id} speaker ${step.speaker}`).toBeDefined()
      }
    }
  })

  it('ask questions whose answer is one of several distinct options', () => {
    for (const story of stories) {
      const questions = story.steps.filter((step) => step.kind === 'question')
      expect(questions.length, story.id).toBeGreaterThan(0)
      for (const question of questions) {
        expect(question.options).toContain(question.answer)
        expect(question.options.length).toBeGreaterThanOrEqual(3)
        expect(new Set(question.options).size).toBe(question.options.length)
      }
    }
  })

  it('open once the named lesson is done', () => {
    const story = storyById('story-cafe')!
    expect(isStoryUnlocked(story, [])).toBe(false)
    expect(isStoryUnlocked(story, [story.unlockAfter])).toBe(true)
  })

  it('give full XP the first time and a little on replays', () => {
    const today = '2026-12-15'
    const first = applyStoryResult(emptyProgress(), 'story-cafe', today)
    expect(first.xpGained).toBe(XP_STORY)
    expect(first.state.stories).toEqual(['story-cafe'])
    expect(first.state.streak).toBe(1)
    const again = applyStoryResult(first.state, 'story-cafe', today)
    expect(again.xpGained).toBe(XP_STORY_REPLAY)
    expect(again.state.stories).toEqual(['story-cafe'])
  })

  it('keep stories read on either side when a guest signs in', () => {
    const remote = sanitizeProgress({ ...emptyProgress(), stories: ['story-partido'] })
    const guest = sanitizeProgress({ ...emptyProgress(), stories: ['story-cafe', 'story-partido'] })
    const extra = guestContribution(null, guest)
    const merged = mergeAccount(remote, extra.progress, extra.isDelta)
    expect(merged.stories).toEqual(['story-cafe', 'story-partido'])
    expect(sanitizeProgress({ ...emptyProgress(), stories: [3, 'x'] as never }).stories).toEqual(['x'])
  })
})
