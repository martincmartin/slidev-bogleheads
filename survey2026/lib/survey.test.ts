import assert from 'node:assert/strict'
import { test } from 'node:test'
import { splitLabel } from './labels.ts'
import type { Summary } from './summary.ts'
import { APPROACH_ANSWERS, INTEREST_LEVELS, TALKS } from './survey-form.ts'
import { loadSurvey, meanScore, rankTalks } from './survey.ts'

/** A summary in which talk `index` has `levelCounts(index, approachIndex)`. */
function makeSummary(levelCounts: (talkIndex: number, approachIndex: number) => number[]): Summary {
  return {
    approaches: APPROACH_ANSWERS.map((answer) => ({ answer, count: 0 })),
    interestLevels: INTEREST_LEVELS.map((level) => level.answer),
    otherTopicsAnswered: 0,
    struggleAnswered: 0,
    commentsAnswered: 0,
    formatChoices: [],
    formatWriteIns: 0,
    presenting: [0, 0, 0],
    planning: [0, 0, 0, 0],
    talks: TALKS.map((talk, talkIndex) => ({
      topic: talk.topic,
      levelCounts: APPROACH_ANSWERS.map((_answer, approachIndex) => levelCounts(talkIndex, approachIndex)),
    })),
  }
}

const NONE = [0, 0, 0, 0, 0]

test('meanScore counts no answer and "Unlikely" as 0, then 1 for each level', () => {
  // Levels: none, unlikely, might, probably, definitely.
  const survey = loadSurvey(makeSummary(() => [1, 1, 1, 1, 1]))
  const talk = survey.talks[0]
  assert.ok(talk)
  assert.equal(meanScore(talk, survey.approaches), (0 + 0 + 1 + 2 + 3) / 5)
})

test('meanScore uses only the respondents of the given approaches', () => {
  const survey = loadSurvey(makeSummary((_talk, approach) => (approach === 0 ? [0, 0, 0, 0, 2] : [0, 6, 0, 0, 0])))
  const [first] = survey.approaches
  const talk = survey.talks[0]
  assert.ok(first && talk)
  assert.equal(meanScore(talk, [first]), 3)
  assert.equal(meanScore(talk, survey.approaches), 6 / 20)
})

test('rankTalks breaks a tie by the score of everyone, then by the form order', () => {
  // In approach 0, talks 0, 1 and 2 tie. Over everyone, talk 2 is best (mean 3),
  // and talks 0 and 1 tie (mean 1.5).
  const survey = loadSurvey(
    makeSummary((talk, approach) => {
      if (approach === 0) return talk <= 2 ? [0, 0, 0, 0, 1] : NONE
      if (talk === 2) return [0, 0, 0, 0, 1]
      return talk <= 1 ? [0, 1, 0, 0, 0] : NONE
    }),
  )
  const [first] = survey.approaches
  assert.ok(first)
  const ranked = rankTalks(survey.talks, [first], survey.approaches).slice(0, 3)
  assert.deepEqual(
    ranked.map((entry) => entry.talk),
    [survey.talks[2], survey.talks[0], survey.talks[1]],
  )
  assert.deepEqual(
    ranked.map((entry) => entry.score),
    [3, 3, 3],
  )
})

test('loadSurvey rejects a summary that does not match the form', () => {
  const summary = makeSummary(() => NONE)
  assert.throws(() => loadSurvey({ ...summary, talks: summary.talks.slice(1) }), /Run pnpm summarize/)
})

test('splitLabel splits at the first " — ", else at the first ": "', () => {
  assert.deepEqual(splitLabel('Advanced — Assume familiarity: nuances.'), {
    heading: 'Advanced',
    description: 'Assume familiarity: nuances.',
  })
  assert.deepEqual(splitLabel('REITs: Real Estate Investment Trusts'), {
    heading: 'REITs',
    description: 'Real Estate Investment Trusts',
  })
  assert.deepEqual(splitLabel('TIPS'), { heading: 'TIPS', description: undefined })
})
