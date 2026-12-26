import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  favoritesByLevel,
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
  struggleItems,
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
  // Talk n has n respondents at "Definitely attend" and 1 at "Unlikely", so a
  // later talk scores higher.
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
  assert.throws(
    () => talkExtremes(loadSurvey(summary), Math.floor(TALKS.length / 2) + 1),
    /needs a count/,
  )
})

test('featuredTalks gives the top talks, then the talks with the largest gap between the end groups', () => {
  // Overall, a later talk scores higher. Talk 0 also has the largest gap:
  // approach 0 says Definitely, the last says Unlikely.
  const summary = makeSummary(
    (talkIndex, approachIndex) => {
      if (talkIndex === 0)
        return approachIndex === 0 ? [0, 0, 0, 0, 2] : [0, 2, 0, 0, 0]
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
  // Talk 0 is most wanted at approach 0, talk 1 at the last approach, and talk
  // 2 at each approach the same.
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
  // Talk 1 is the best: Definitely at approach 0, and one step less at each
  // approach after it. Every other talk: Unlikely.
  const summary = makeSummary(
    (talkIndex, approachIndex) =>
      [0, 0, 0, 0, 0].map((_none, level) =>
        level === (talkIndex === 1 ? 4 - approachIndex : 1) ? 1 : 0,
      ),
    { approaches: APPROACH_ANSWERS.map((answer) => ({ answer, count: 1 })) },
  )
  assert.deepEqual(interestPanels(loadSurvey(summary), 2, 0), [
    { label: TALKS[0]?.shortName, values: [0, 0, 0, 0] },
    { label: TALKS[1]?.shortName, values: [3, 2, 1, 0] },
  ])
})

test('favoritesByLevel gives the most wanted talks of each approach, then the rest of the most wanted of all', () => {
  // The first approach has one person, who wants talk 0 most, then talks 1 to 3
  // alike. Each other approach has two, who want only the last two talks.
  const last = TALKS.length - 1
  const summary = makeSummary(
    (talkIndex, approachIndex) => {
      if (approachIndex === 0) {
        if (talkIndex === 0) return [0, 0, 0, 0, 1]
        return talkIndex <= 3 ? [0, 0, 0, 1, 0] : [0, 1, 0, 0, 0]
      }
      return talkIndex >= last - 1 ? [0, 0, 0, 0, 2] : [0, 2, 0, 0, 0]
    },
    {
      approaches: APPROACH_ANSWERS.map((answer, index) => ({
        answer,
        count: index === 0 ? 1 : 2,
      })),
    },
  )
  const highlights = [TALKS[last], TALKS[1]].filter(
    (talk) => talk !== undefined,
  )
  const favorite = (
    index: number,
    rank: number,
    distinct: boolean,
    highlightClick: number,
  ) => ({ rank, label: TALKS[index]?.shortName, distinct, highlightClick })
  const [first, second] = favoritesByLevel(loadSurvey(summary), 2, highlights)
  // Talks 1 to 3 tie for the second rank: the list ends at its length.
  assert.deepEqual(first?.favorites, [
    favorite(0, 1, true, 0),
    favorite(1, 2, true, 2),
  ])
  assert.deepEqual(first.others, [
    favorite(last - 1, 5, false, 0),
    favorite(last, 5, false, 1),
  ])
  assert.deepEqual(second?.favorites, [
    favorite(last - 1, 1, false, 0),
    favorite(last, 1, false, 1),
  ])
  assert.deepEqual(second.others, [])
})

test('favoritesByLevel orders tied talks by their most interested answers, then as in the form', () => {
  // Four people. Talks 0 to 3 all score 6. Talk 2 has the most "Definitely",
  // and talk 1 has none. Talks 0 and 3 differ only in "Unlikely" and no answer.
  const counts = [
    [0, 1, 1, 1, 1],
    [0, 1, 0, 3, 0],
    [0, 2, 0, 0, 2],
    [1, 0, 1, 1, 1],
  ]
  const summary = makeSummary(
    (talkIndex) => counts[talkIndex] ?? [0, 4, 0, 0, 0],
    { approaches: APPROACH_ANSWERS.map((answer) => ({ answer, count: 4 })) },
  )
  const [list] = favoritesByLevel(loadSurvey(summary), 4)
  assert.deepEqual(
    list?.favorites.map(({ rank, label }) => ({ rank, label })),
    [2, 0, 3, 1].map((index) => ({ rank: 1, label: TALKS[index]?.shortName })),
  )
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

test('struggleItems gives a bar for each theme, in order, with its number of respondents', () => {
  const items = struggleItems({
    answered: 4,
    questions: 3,
    themes: [
      { name: 'Portfolio', count: 2 },
      { name: 'Estate', count: 1 },
    ],
    volunteers: 0,
    offering: 3,
  })
  assert.deepEqual(items, [
    { label: 'Portfolio', value: 2 },
    { label: 'Estate', value: 1 },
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
