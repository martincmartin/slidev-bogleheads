// The claims that the slide titles and the speaker notes in slides.md make
// about the data. They are text, so a new CSV can make them false with no
// other error. See docs/survey-data.md.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { OTHER_TOPICS } from './free-text.ts'
import { featuredTalks, formatAnswered, formatDiscussionCount, formatOptionCount, respondentCount } from './slides.ts'
import { TALK_FORMAT } from './survey-form.ts'
import { survey } from './survey-data.ts'
import { meanScore, rankTalks } from './survey.ts'

// The SHA-256 of data/summary.json for which someone last checked each
// number in the titles and the notes, and ran pnpm level-differences.
const CHECKED_SUMMARY = 'acff360f39231da48a75d4a296f103edf1631765ff2e07b812757702f46e652a'

test('the titles and the notes were checked against this data/summary.json', () => {
  const hash = createHash('sha256')
    .update(readFileSync(new URL('../data/summary.json', import.meta.url)))
    .digest('hex')
  assert.equal(
    hash,
    CHECKED_SUMMARY,
    'The data changed. Check the numbers in the titles and the speaker notes, run pnpm level-differences, then set CHECKED_SUMMARY.',
  )
})

test('"Most Want Depth Beyond the Basics": the two deepest approaches have more than half', () => {
  const deepest = survey.approaches.slice(-2).reduce((sum, approach) => sum + approach.count, 0)
  assert.ok(2 * deepest > respondentCount(survey))
})

test('"Taxes and Open Discussion Top the List"', () => {
  const ranked = rankTalks(survey.talks, survey.approaches)
  assert.deepEqual(
    ranked.slice(0, 2).map((entry) => entry.talk.shortName),
    ['Taxes', 'Open Discussion'],
  )
})

test("the level slide's notes: Advanced agree on the top two, and rate withdrawal rates and AI lower", () => {
  const advanced = survey.approaches.at(-1)
  assert.ok(advanced)
  const topTwo = (approaches: typeof survey.approaches): string[] =>
    rankTalks(survey.talks, approaches)
      .slice(0, 2)
      .map((entry) => entry.talk.shortName)
      .sort()
  assert.deepEqual(topTwo([advanced]), topTwo(survey.approaches))
  for (const name of ['Withdrawal Rates', 'AI vs. Indexing']) {
    const talk = survey.talks.find((candidate) => candidate.shortName === name)
    assert.ok(talk)
    assert.ok(meanScore(talk, [advanced]) < meanScore(talk, survey.approaches))
  }
})

test('the level slide shows Medicare sixth and Boglehead Basics as its contrast, as its frontmatter and notes say', () => {
  assert.deepEqual(
    featuredTalks(survey, 6, 1)
      .slice(5)
      .map((talk) => talk.shortName),
    ['Medicare', 'Boglehead Basics'],
  )
})

test('"Estate Planning Is Still Wanted": it is the theme most named', () => {
  const [first, second] = OTHER_TOPICS.themes
  assert.ok(first && second)
  assert.equal(first.name, 'Estate planning')
  assert.ok(first.count > second.count)
})

test('"The Talk Stays, and Most Want Discussion Too": each has more than half', () => {
  const answered = formatAnswered(survey)
  assert.ok(2 * formatOptionCount(survey, TALK_FORMAT) > answered)
  assert.ok(2 * formatDiscussionCount(survey) > answered)
})
