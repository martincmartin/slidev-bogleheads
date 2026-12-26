// The claims that the slide titles and the speaker notes in slides.md make
// about the data. They are text, so a new CSV can make them false with no
// other error. See docs/survey-data.md.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { OTHER_TOPICS } from './free-text.ts'
import {
  favoritesByLevel,
  featuredTalks,
  formatAnswered,
  formatDiscussionCount,
  formatOptionCount,
  interestByLevel,
  respondentCount,
} from './slides.ts'
import { TALK_FORMAT } from './survey-form.ts'
import { survey } from './survey-data.ts'
import { meanScore, rankTalks } from './survey.ts'

// The SHA-256 of data/summary.json for which someone last checked each
// number in the titles and the notes, and ran pnpm level-differences.
const CHECKED_SUMMARY =
  'e4f1ebd2e04e63f6c0794537a59e8c0c9f8b53ba64624a8ccb8ff18d87daab1f'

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

test('"Most want depth beyond the basics": the two deepest approaches have more than half', () => {
  const deepest = survey.approaches
    .slice(-2)
    .reduce((sum, approach) => sum + approach.count, 0)
  assert.ok(2 * deepest > respondentCount(survey))
})

test('"Taxes and open discussion top the list"', () => {
  const ranked = rankTalks(survey.talks, survey.approaches)
  assert.deepEqual(
    ranked.slice(0, 2).map((entry) => entry.talk.shortName),
    ['Taxes', 'Open Discussion'],
  )
})

test("the level slide's notes: each level's own order", () => {
  const [foundational, foundations, mostly, advanced] = survey.approaches.map(
    (approach) =>
      rankTalks(survey.talks, [approach]).sort(
        (one, other) => other.score - one.score,
      ),
  )
  assert.ok(foundational && foundations && mostly && advanced)
  const names = (ranked: typeof mostly): string[] =>
    ranked.map((entry) => entry.talk.shortName)
  assert.deepEqual(names(foundational).slice(0, 2), [
    'Withdrawal Rates',
    'Boglehead Basics',
  ])
  assert.deepEqual(names(foundations).slice(0, 2), ['Taxes', 'Open Discussion'])
  assert.deepEqual(names(mostly).slice(0, 4), [
    'Taxes',
    'Withdrawal Rates',
    'Open Discussion',
    'Roth Conversions',
  ])
  assert.deepEqual(names(advanced).slice(0, 2), ['Taxes', 'Roth Conversions'])
})

test('"What we heard" and the level slide: at least three of the top five talks of every level are in the top five of all respondents', () => {
  for (const { name, favorites } of favoritesByLevel(survey, 5)) {
    const shared = favorites.filter((favorite) => !favorite.distinct)
    assert.ok(shared.length >= 3, name)
  }
})

test('"A few talks skew basic or advanced": the levels are in opposite orders on the first and the last row of the backup slides', () => {
  const { rows } = interestByLevel(survey, 7, 1)
  const steps = [rows[0], rows.at(-1)].map((row) => {
    assert.ok(row)
    const values = row.points.map((point) => point.value)
    return [
      row.label,
      values
        .slice(1)
        .map((value, index) => Math.sign(value - (values[index] ?? 0))),
    ]
  })
  assert.deepEqual(steps, [
    ['Roth Conversions', [1, 1, 1]],
    ['Boglehead Basics', [-1, -1, -1]],
  ])
})

test('the level slide shows seven talks because the sixth and the seventh tie, and Boglehead Basics as its contrast', () => {
  const lastRows = featuredTalks(survey, 7, 1).slice(5)
  assert.deepEqual(
    lastRows.map((talk) => talk.shortName),
    ['RMDs', 'Cybersecurity', 'Boglehead Basics'],
  )
  const [sixth, seventh] = lastRows.map((talk) =>
    meanScore(talk, survey.approaches),
  )
  assert.equal(sixth, seventh)
})

test('withdrawal rates and Roth conversions are third and fourth, listed as a tie, and their scores are close', () => {
  const [third, fourth] = rankTalks(survey.talks, survey.approaches).slice(2, 4)
  assert.ok(third && fourth)
  assert.deepEqual(
    [third.talk.shortName, fourth.talk.shortName],
    ['Withdrawal Rates', 'Roth Conversions'],
  )
  assert.ok(Math.abs(third.score - fourth.score) < 0.05)
})

test('"Many other ideas are about life changes": after estate planning, most mentions are of a life change, and only health and aging has more than two', () => {
  const [first, ...others] = OTHER_TOPICS.themes
  assert.ok(first)
  assert.equal(first.name, 'Estate planning')
  const mentions = (themes: typeof others): number =>
    themes.reduce((sum, theme) => sum + theme.count, 0)
  assert.ok(
    2 * mentions(others.filter((theme) => theme.lifeChange)) > mentions(others),
  )
  assert.deepEqual(
    others
      .filter((theme) => theme.count > 2)
      .map((theme) => [theme.name, theme.count]),
    [['Health and aging', 4]],
  )
})

test('"Keep the talk, add member discussion": each has more than half', () => {
  const answered = formatAnswered(survey)
  assert.ok(2 * formatOptionCount(survey, TALK_FORMAT) > answered)
  assert.ok(2 * formatDiscussionCount(survey) > answered)
})
