import assert from 'node:assert/strict'
import { test } from 'node:test'
import { splitLabel } from './labels.ts'
import { makeSummary } from './summary-fixture.ts'
import { loadSurvey, meanScore, rankTalks } from './survey.ts'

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

test('rankTalks ranks by the mean score of the given approaches, and a tie keeps the form order', () => {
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
  const ranked = rankTalks(survey.talks, [first]).slice(0, 3)
  assert.deepEqual(
    ranked.map((entry) => entry.talk),
    [survey.talks[0], survey.talks[1], survey.talks[2]],
  )
  assert.deepEqual(
    ranked.map((entry) => entry.score),
    [3, 3, 3],
  )
  assert.equal(rankTalks(survey.talks, survey.approaches)[0]?.talk, survey.talks[2])
})

test('loadSurvey rejects a summary that does not match the form', () => {
  const summary = makeSummary(() => NONE)
  assert.throws(() => loadSurvey({ ...summary, talks: summary.talks.slice(1) }), /Run pnpm summarize/)
  // A level-count row that is too short, and an approach row that is missing.
  assert.throws(() => loadSurvey(makeSummary(() => [0, 0, 0, 0])), /level counts/)
  const [first, ...others] = summary.talks
  assert.ok(first)
  assert.throws(
    () => loadSurvey({ ...summary, talks: [{ ...first, levelCounts: first.levelCounts.slice(1) }, ...others] }),
    /level counts/,
  )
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
