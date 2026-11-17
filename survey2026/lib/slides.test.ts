import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  formatAnswered,
  formatDiscussionShare,
  formatItems,
  interestByLevel,
  interestTicks,
  levelStrips,
  noAnswerEquivalent,
  otherTopicItems,
  positiveCount,
  positiveText,
  talkExtremes,
} from './slides.ts'
import type { Summary } from './summary.ts'
import { APPROACH_ANSWERS, FORMAT_OPTIONS, INTEREST_LEVELS, TALKS } from './survey-form.ts'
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
    otherTopicsAnswered: 0,
    struggleAnswered: 0,
    commentsAnswered: 0,
    formatChoices: [],
    formatWriteIns: 0,
    presenting: [0, 0, 0],
    planning: [0, 0, 0, 0],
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

test('featuredTalks gives the top talks, then the talks with the largest gap between the end groups', () => {
  // Overall, a later talk scores higher. Talk 0 also has the largest gap: approach 0 says Definitely, the last says Unlikely.
  const summary: Summary = {
    approaches: APPROACH_ANSWERS.map((answer) => ({ answer, count: 2 })),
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
      levelCounts: APPROACH_ANSWERS.map((_answer, approachIndex) => {
        if (talkIndex === 0) return approachIndex === 0 ? [0, 0, 0, 0, 2] : [0, 2, 0, 0, 0]
        return [0, 1, 0, 0, talkIndex]
      }),
    })),
  }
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
  // levelStrips highlights the same talks, in the same order, and has a dot for every talk in each row.
  const strips = levelStrips(loadSurvey(summary), 2, 1)
  assert.deepEqual(
    strips.highlights.map((highlight) => highlight.label),
    result.rows.map((row) => row.label),
  )
  assert.equal(strips.rows.length, APPROACH_ANSWERS.length)
  for (const row of strips.rows) {
    assert.equal(row.points.length, TALKS.length)
    assert.equal(row.points.filter((point) => point.highlight !== undefined).length, 3)
  }
})

test('otherTopicItems gives a bar for each theme, with its name and description', () => {
  const items = otherTopicItems({
    answered: 3,
    themes: [
      { name: 'Wills', description: 'And trusts', count: 2 },
      { name: 'Bonds', description: 'Ladders', count: 1 },
    ],
    singleTopics: 1,
  })
  assert.deepEqual(items, [
    { label: 'Wills — And trusts', value: 2 },
    { label: 'Bonds — Ladders', value: 1 },
  ])
})

test('format helpers count each option once per person, and the discussion share', () => {
  const survey = loadSurvey({
    approaches: APPROACH_ANSWERS.map((answer) => ({ answer, count: 0 })),
    interestLevels: INTEREST_LEVELS.map((level) => level.answer),
    talks: TALKS.map((talk) => ({ topic: talk.topic, levelCounts: APPROACH_ANSWERS.map(() => [0, 0, 0, 0, 0]) })),
    otherTopicsAnswered: 0,
    struggleAnswered: 0,
    commentsAnswered: 0,
    // 3 people: options 0 and 2, option 0 only, a write-in only.
    formatChoices: [
      { options: [0, 2], count: 1 },
      { options: [0], count: 1 },
      { options: [], count: 1 },
    ],
    formatWriteIns: 1,
    presenting: [0, 0, 0],
    planning: [0, 0, 0, 0],
  })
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
