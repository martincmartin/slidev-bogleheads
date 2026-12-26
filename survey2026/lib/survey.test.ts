import assert from 'node:assert/strict'
import { test } from 'node:test'
import { splitLabel } from './labels.ts'
import { NO_LEVELS, makeSummary } from './summary-fixture.ts'
import { APPROACH_ANSWERS, TALKS, TIED_TALKS } from './survey-form.ts'
import { levelSkew, loadSurvey, meanScore, rankTalks } from './survey.ts'

test('meanScore counts no answer and "Unlikely" as 0, then 1 for each level', () => {
  // Levels: none, unlikely, might, probably, definitely.
  const survey = loadSurvey(makeSummary(() => [1, 1, 1, 1, 1]))
  const talk = survey.talks[0]
  assert.ok(talk)
  assert.equal(meanScore(talk, survey.approaches), (0 + 0 + 1 + 2 + 3) / 5)
})

test('meanScore uses only the respondents of the given approaches', () => {
  const survey = loadSurvey(
    makeSummary((_talk, approach) =>
      approach === 0 ? [0, 0, 0, 0, 2] : [0, 6, 0, 0, 0],
    ),
  )
  const [first] = survey.approaches
  const talk = survey.talks[0]
  assert.ok(first && talk)
  assert.equal(meanScore(talk, [first]), 3)
  assert.equal(meanScore(talk, survey.approaches), 6 / 20)
})

test('rankTalks ranks by the mean score of the given approaches, and a tie keeps the form order', () => {
  // In approach 0, talks 0, 1 and 2 tie. Over everyone, talk 2 is best (mean
  // 3), and talks 0 and 1 tie (mean 1.5).
  const survey = loadSurvey(
    makeSummary((talk, approach) => {
      if (approach === 0) return talk <= 2 ? [0, 0, 0, 0, 1] : NO_LEVELS
      if (talk === 2) return [0, 0, 0, 0, 1]
      return talk <= 1 ? [0, 1, 0, 0, 0] : NO_LEVELS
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
  assert.equal(
    rankTalks(survey.talks, survey.approaches)[0]?.talk,
    survey.talks[2],
  )
})

test('rankTalks lists a set of TIED_TALKS in the form order, although a later one scores higher', () => {
  const [tie] = TIED_TALKS
  assert.ok(tie)
  const places = tie.map((talk) => TALKS.indexOf(talk))
  // 10 respondents: the talks of the set score 20/10, 21/10 and so on. Talk 0
  // scores 30/10, and the others 0.
  const survey = loadSurvey(
    makeSummary((talk, approach) => {
      if (approach !== 0) return NO_LEVELS
      const place = places.indexOf(talk)
      if (place >= 0) return [0, 0, 0, 10 - place, place]
      return talk === 0 ? [0, 0, 0, 0, 10] : [0, 10, 0, 0, 0]
    }),
  )
  const ranked = rankTalks(survey.talks, survey.approaches).slice(
    0,
    1 + tie.length,
  )
  assert.deepEqual(
    ranked.map((entry) => entry.talk.topic),
    [TALKS[0], ...tie].map((talk) => talk?.topic),
  )
  // Each keeps its own score.
  assert.deepEqual(
    ranked.slice(1).map((entry) => entry.score),
    tie.map((_talk, place) => (20 + place) / 10),
  )
  // With another talk between them, their scores decide.
  const apart = loadSurvey(
    makeSummary((talk, approach) => {
      if (approach !== 0) return NO_LEVELS
      const place = places.indexOf(talk)
      if (place >= 0) return place === 0 ? [0, 0, 10, 0, 0] : [0, 0, 0, 0, 10]
      return talk === 0 ? [0, 0, 0, 10, 0] : [0, 10, 0, 0, 0]
    }),
  )
  assert.deepEqual(
    rankTalks(apart.talks, apart.approaches)
      .slice(0, 1 + tie.length)
      .map((entry) => entry.talk.topic),
    [...tie.slice(1), TALKS[0], tie[0]].map((talk) => talk?.topic),
  )
})

test('levelSkew gives the change from the first approach to the last on a line fitted through all respondents', () => {
  // Talk 0 goes from 0 to 3 in equal steps, talk 1 from 3 to 0, and only the
  // last approach wants talk 2.
  const survey = loadSurvey(
    makeSummary(
      (talk, approach) => {
        const score =
          [approach, 3 - approach, approach === 3 ? 3 : 0][talk] ?? 0
        const people = approach === 3 ? 3 : 1
        return [0, 0, 0, 0, 0].map((_none, level) =>
          level === score + 1 ? people : 0,
        )
      },
      {
        approaches: APPROACH_ANSWERS.map((answer, approach) => ({
          answer,
          count: approach === 3 ? 3 : 1,
        })),
      },
    ),
  )
  const skews = survey.talks
    .slice(0, 4)
    .map((talk) => levelSkew(talk, survey.approaches))
  // Talk 2: the steps are 0, 1, 2 and three times 3, with mean 2. Slope (3 · 1
  // · 3) / (4 + 1 + 0 + 3) = 9 / 8.
  assert.deepEqual(skews, [3, -3, (3 * 9) / 8, 0])
})

test('loadSurvey rejects a summary that does not match the form', () => {
  const summary = makeSummary(() => NO_LEVELS)
  assert.throws(
    () => loadSurvey({ ...summary, talks: summary.talks.slice(1) }),
    /Run pnpm summarize/,
  )
  // A level-count row that is too short, and an approach row that is missing.
  assert.throws(
    () => loadSurvey(makeSummary(() => [0, 0, 0, 0])),
    /level counts/,
  )
  const [first, ...others] = summary.talks
  assert.ok(first)
  assert.throws(
    () =>
      loadSurvey({
        ...summary,
        talks: [
          { ...first, levelCounts: first.levelCounts.slice(1) },
          ...others,
        ],
      }),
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
  assert.deepEqual(splitLabel('TIPS'), {
    heading: 'TIPS',
    description: undefined,
  })
})
