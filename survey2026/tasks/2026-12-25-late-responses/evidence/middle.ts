// Which talks do the two middle levels want more than both end levels? For
// each talk: the mean of the middle (Foundations + intermediate, Mostly
// intermediate), less the mean of each end. A talk is a hump only if both
// are above 0, so its statistic is the smaller of the two leads, each as a
// t value. p for a hump is the larger of the two one-sided p values. The
// correction for 25 talks takes the largest statistic of each shuffle of
// the levels. Prints aggregates only. Usage, from the project root:
//   node tasks/2026-12-25-late-responses/evidence/middle.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { seededRandom } from './scripts/level-differences.ts'
import { INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

const ROUNDS = 20_000
const people = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) => ({
  level: approachIndexOf(row, rowIndex),
  scores: TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0),
}))
const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length
/** 0: Foundational, 1: the middle, 2: Advanced. */
const groupOf = (level: number): number => (level === 0 ? 0 : level === 3 ? 2 : 1)

/** The lead of the middle over each end, and each lead as a t value (Welch). */
function leads(groups: readonly number[], values: readonly number[]): { lead: number[]; t: number[] } {
  const count = [0, 0, 0]; const sum = [0, 0, 0]; const squares = [0, 0, 0]
  for (let index = 0; index < groups.length; index++) {
    const group = groups[index] ?? 0; const value = values[index] ?? 0
    count[group] = (count[group] ?? 0) + 1; sum[group] = (sum[group] ?? 0) + value; squares[group] = (squares[group] ?? 0) + value * value
  }
  const average = sum.map((total, group) => total / (count[group] ?? 1))
  const error = squares.map((total, group) => { const n = count[group] ?? 1; return Math.max(1e-3, total / n - (average[group] ?? 0) ** 2) / (n - 1) })
  const lead = [0, 2].map((end) => (average[1] ?? 0) - (average[end] ?? 0))
  return { lead, t: lead.map((value, index) => value / Math.sqrt((error[1] ?? 0) + (error[index * 2] ?? 0))) }
}

for (const [label, relative] of [['scores', false], ["scores less each person's own mean", true]] as const) {
  const random = seededRandom(20261229)
  const columns = TALKS.map((_talk, talk) => people.map((person) => (person.scores[talk] ?? 0) - (relative ? mean(person.scores) : 0)))
  const groups = people.map((person) => groupOf(person.level))
  const observed = columns.map((values) => leads(groups, values))
  const atLeast = TALKS.map(() => [0, 0]); const corrected = TALKS.map(() => 0)
  const shuffled = [...groups]
  for (let round = 0; round < ROUNDS; round++) {
    for (let index = shuffled.length - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1)); const kept = shuffled[index] ?? 0
      shuffled[index] = shuffled[other] ?? 0; shuffled[other] = kept
    }
    const draws = columns.map((values) => leads(shuffled, values).t)
    const largest = Math.max(...draws.map((t) => Math.min(...t)))
    observed.forEach(({ t }, talk) => {
      const tally = atLeast[talk] ?? []
      t.forEach((value, end) => { if ((draws[talk]?.[end] ?? 0) >= value - 1e-12) tally[end] = (tally[end] ?? 0) + 1 })
      if (largest >= Math.min(...t) - 1e-12) corrected[talk] = (corrected[talk] ?? 0) + 1
    })
  }
  const share = (count: number): number => (count + 1) / (ROUNDS + 1)
  console.log(`\n# ${label}: the lead of the middle (61) over Foundational (7) and over Advanced (17), of 3`)
  TALKS.map((talk, index) => {
    const [first, last] = (atLeast[index] ?? []).map(share)
    const levels = [0, 1, 2, 3].map((level) => mean((columns[index] ?? []).filter((_value, person) => people[person]?.level === level)).toFixed(2))
    return { talk, levels, lead: observed[index]?.lead ?? [], first: first ?? 1, last: last ?? 1, all: share(corrected[index] ?? 0) }
  })
    .filter((entry) => entry.lead.every((value) => value > 0))
    .sort((one, other) => Math.max(one.first, one.last) - Math.max(other.first, other.last))
    .forEach(({ talk, levels, lead, first, last, all }) => {
      console.log(`${talk.shortName.padEnd(23)} ${levels.join(' / ')}  over Foundational +${(lead[0] ?? 0).toFixed(2)} (p ${first.toFixed(3)}), over Advanced +${(lead[1] ?? 0).toFixed(2)} (p ${last.toFixed(3)}); both: p ${Math.max(first, last).toFixed(3)}, corrected for 25: ${all.toFixed(2)}`)
    })
}
