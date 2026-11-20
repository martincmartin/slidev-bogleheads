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
const CHECKED_SUMMARY = 'fb7ee2a4fdc0434cb83b83616480ec09653fdb615d4119df857632d6058c53a7'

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
  const deepest = survey.approaches.slice(-2).reduce((sum, approach) => sum + approach.count, 0)
  assert.ok(2 * deepest > respondentCount(survey))
})

test('"Taxes and open discussion top the list"', () => {
  const ranked = rankTalks(survey.talks, survey.approaches)
  assert.deepEqual(
    ranked.slice(0, 2).map((entry) => entry.talk.shortName),
    ['Taxes', 'Open Discussion'],
  )
})

function talkNamed(name: string): (typeof survey.talks)[number] {
  const talk = survey.talks.find((candidate) => candidate.shortName === name)
  assert.ok(talk, `no talk ${name}`)
  return talk
}

test("the level slide's notes: Advanced put taxes first, the open discussion ties for second, and they rate withdrawal rates and AI lower", () => {
  const advanced = survey.approaches.at(-1)
  assert.ok(advanced)
  const scores = survey.talks.map((talk) => ({ name: talk.shortName, score: meanScore(talk, [advanced]) }))
  const [first, ...rest] = [...scores].sort((one, other) => other.score - one.score)
  assert.ok(first)
  assert.equal(first.name, 'Taxes')
  const second = Math.max(...rest.map((entry) => entry.score))
  assert.ok(first.score > second)
  assert.deepEqual(
    rest
      .filter((entry) => Math.abs(entry.score - second) < 1e-9)
      .map((entry) => entry.name)
      .sort(),
    ['Medicare', 'Open Discussion', 'Roth Conversions'],
  )
  for (const name of ['Withdrawal Rates', 'AI vs. Indexing']) {
    assert.ok(meanScore(talkNamed(name), [advanced]) < meanScore(talkNamed(name), survey.approaches))
  }
})

test("the level slide's notes: Foundational differ from Advanced most on the basics (more), and taxes and Roth conversions (less)", () => {
  const [foundational] = survey.approaches
  const advanced = survey.approaches.at(-1)
  assert.ok(foundational && advanced)
  const gaps = survey.talks
    .map((talk) => ({ name: talk.shortName, gap: meanScore(talk, [foundational]) - meanScore(talk, [advanced]) }))
    .sort((one, other) => Math.abs(other.gap) - Math.abs(one.gap))
    .slice(0, 3)
  assert.deepEqual(
    gaps.map((entry) => [entry.name, Math.sign(entry.gap)]),
    [
      ['Boglehead Basics', 1],
      ['Taxes', -1],
      ['Roth Conversions', -1],
    ],
  )
})

test('the level slide shows Medicare sixth and Boglehead Basics as its contrast, as its frontmatter and notes say', () => {
  assert.deepEqual(
    featuredTalks(survey, 6, 1)
      .slice(5)
      .map((talk) => talk.shortName),
    ['Medicare', 'Boglehead Basics'],
  )
})

test('"Many other ideas are about life changes": after estate planning, most mentions are of a life change, and no theme has more than two', () => {
  const [first, ...others] = OTHER_TOPICS.themes
  assert.ok(first)
  assert.equal(first.name, 'Estate planning')
  const mentions = (themes: typeof others): number => themes.reduce((sum, theme) => sum + theme.count, 0)
  assert.ok(2 * mentions(others.filter((theme) => theme.lifeChange)) > mentions(others))
  assert.ok(others.every((theme) => theme.count <= 2))
})

test('"The talk stays, and most want discussion too": each has more than half', () => {
  const answered = formatAnswered(survey)
  assert.ok(2 * formatOptionCount(survey, TALK_FORMAT) > answered)
  assert.ok(2 * formatDiscussionCount(survey) > answered)
})
