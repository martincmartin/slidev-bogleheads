import assert from 'node:assert/strict'
import { test } from 'node:test'
import { interestTicks, noAnswerEquivalent, talkExtremes } from './slides.ts'
import type { Summary } from './summary.ts'
import { APPROACH_ANSWERS, INTEREST_LEVELS, TALKS } from './survey-form.ts'
import { loadSurvey } from './survey.ts'

test('interestTicks names each score by its answer, lowest first', () => {
  assert.deepEqual(noAnswerEquivalent(), 'Unlikely to attend')
  assert.deepEqual(interestTicks(), [
    { value: 0, label: 'Unlikely' },
    { value: 1, label: 'Might' },
    { value: 2, label: 'Probably' },
    { value: 3, label: 'Definitely' },
  ])
})

test('talkExtremes gives the best and the worst talks, best first, and the number between', () => {
  // Talk n has n respondents at "Definitely attend" and 1 at "Unlikely", so a later talk scores higher.
  const summary: Summary = {
    approaches: APPROACH_ANSWERS.map((answer) => ({ answer, count: 0 })),
    interestLevels: INTEREST_LEVELS.map((level) => level.answer),
    talks: TALKS.map((talk, talkIndex) => ({
      topic: talk.topic,
      levelCounts: APPROACH_ANSWERS.map(() => [0, 1, 0, 0, talkIndex]),
    })),
  }
  const extremes = talkExtremes(loadSurvey(summary), 2)
  const last = TALKS.length - 1
  assert.deepEqual(
    extremes.top.map((item) => item.label),
    [TALKS[last]?.topic, TALKS[last - 1]?.topic],
  )
  assert.deepEqual(
    extremes.bottom.map((item) => item.label),
    [TALKS[1]?.topic, TALKS[0]?.topic],
  )
  assert.equal(extremes.between, TALKS.length - 4)
  assert.throws(() => talkExtremes(loadSurvey(summary), Math.floor(TALKS.length / 2) + 1), /needs a count/)
})
