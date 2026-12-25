import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  formatAnswered,
  formatDiscussionShare,
  formatItems,
  interestByLevel,
  interestPanels,
  INTEREST_TICKS,
  NO_ANSWER_EQUIVALENT,
  otherTopicItems,
  positiveCount,
  positiveText,
  talkExtremes,
} from './slides.ts'
import { NO_LEVELS, makeSummary } from './summary-fixture.ts'
import { APPROACH_ANSWERS, FORMAT_OPTIONS, TALKS } from './survey-form.ts'
import { loadSurvey } from './survey.ts'

test('INTEREST_TICKS names each score by its answer, lowest first', () => {
  assert.deepEqual(NO_ANSWER_EQUIVALENT, 'Unlikely to attend')
  assert.deepEqual(INTEREST_TICKS, [
    { value: 0, label: 'Unlikely' },
    { value: 1, label: 'Might' },
    { value: 2, label: 'Probably' },
    { value: 3, label: 'Definitely' },
  ])
})

test('talkExtremes gives the best and the worst talks, best first, and the number between', () => {
  // Talk n has n respondents at "Definitely attend" and 1 at "Unlikely", so a later talk scores higher.
  const summary = makeSummary((talkIndex) => [0, 1, 0, 0, talkIndex])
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

test('featuredTalks gives the top talks, then the talks with the largest gap between the end groups', () => {
  // Overall, a later talk scores higher. Talk 0 also has the largest gap: approach 0 says Definitely, the last says Unlikely.
  const summary = makeSummary(
    (talkIndex, approachIndex) => {
      if (talkIndex === 0) return approachIndex === 0 ? [0, 0, 0, 0, 2] : [0, 2, 0, 0, 0]
      return [0, 1, 0, 0, talkIndex]
    },
    { approaches: APPROACH_ANSWERS.map((answer) => ({ answer, count: 2 })) },
  )
  const result = interestByLevel(loadSurvey(summary), 2, 1)
  const last = TALKS.length - 1
  assert.deepEqual(
    result.rows.map((row) => row.label),
    [TALKS[last]?.shortName, TALKS[last - 1]?.shortName, TALKS[0]?.shortName],
  )
  assert.equal(result.series.length, APPROACH_ANSWERS.length)
  // Each point refers to its series object.
  for (const row of result.rows) {
    row.points.forEach((point, index) => {
      assert.equal(point.series, result.series[index])
    })
  }
})

test('interestByLevel orders the talks from the most advanced to the most basic, and joins the end levels', () => {
  // Talk 0 is most wanted at approach 0, talk 1 at the last approach, and talk 2 at each approach the same.
  const summary = makeSummary(
    (talkIndex, approachIndex) => {
      const level = [4 - approachIndex, approachIndex + 1, 4][talkIndex] ?? 1
      return [0, 0, 0, 0, 0].map((_none, index) => (index === level ? 1 : 0))
    },
    { approaches: APPROACH_ANSWERS.map((answer) => ({ answer, count: 1 })) },
  )
  const result = interestByLevel(loadSurvey(summary), 3, 0)
  assert.deepEqual(
    result.rows.map((row) => row.label),
    [1, 2, 0].map((index) => TALKS[index]?.shortName),
  )
  assert.deepEqual(result.joined, [result.series[0], result.series.at(-1)])
})

test('interestPanels gives the mean at each level for each talk, from the most advanced talk to the most basic', () => {
  // Talk 1 is the best: Definitely at approach 0, and one step less at each approach after it. Every other talk: Unlikely.
  const summary = makeSummary(
    (talkIndex, approachIndex) =>
      [0, 0, 0, 0, 0].map((_none, level) => (level === (talkIndex === 1 ? 4 - approachIndex : 1) ? 1 : 0)),
    { approaches: APPROACH_ANSWERS.map((answer) => ({ answer, count: 1 })) },
  )
  assert.deepEqual(interestPanels(loadSurvey(summary), 2, 0), [
    { label: TALKS[0]?.shortName, values: [0, 0, 0, 0] },
    { label: TALKS[1]?.shortName, values: [3, 2, 1, 0] },
  ])
})

test('otherTopicItems gives a bar for each theme, with its name and description, featuring a life change', () => {
  const items = otherTopicItems({
    answered: 3,
    themes: [
      { name: 'Wills', description: 'And trusts', count: 2, lifeChange: true },
      { name: 'Bonds', description: 'Ladders', count: 1, lifeChange: false },
    ],
    singles: 0,
  })
  assert.deepEqual(items, [
    { label: 'Wills — And trusts', value: 2, featured: true },
    { label: 'Bonds — Ladders', value: 1, featured: false },
  ])
})

test('format helpers count each option once per person, and the discussion share', () => {
  const survey = loadSurvey(
    makeSummary(() => NO_LEVELS, {
      // 3 people: options 0 and 2, option 0 only, a write-in only.
      formatChoices: [
        { options: [0, 2], count: 1 },
        { options: [0], count: 1 },
        { options: [], count: 1 },
      ],
      formatWriteIns: 1,
    }),
  )
  assert.equal(formatAnswered(survey), 3)
  assert.deepEqual(
    formatItems(survey).map((item) => item.value),
    [2, 0, 1, 0],
  )
  // Option 2 is a discussion option; option 0 is not.
  assert.equal(FORMAT_OPTIONS[2]?.discussion, true)
  assert.equal(formatDiscussionShare(survey), '33%')
})

test('positiveCount and positiveText count the "Yes" and "Maybe" answers', () => {
  const [yes, maybe, no] = [
    { answer: 'Yes', shortName: 'yes', positive: true },
    { answer: 'Maybe', shortName: 'maybe', positive: true },
    { answer: 'No', shortName: 'no', positive: false },
  ]
  const answers = [
    { choice: yes, count: 3 },
    { choice: maybe, count: 6 },
    { choice: no, count: 40 },
  ]
  assert.equal(positiveCount(answers), 9)
  assert.equal(positiveText(answers), '3 yes, 6 maybe')
})
