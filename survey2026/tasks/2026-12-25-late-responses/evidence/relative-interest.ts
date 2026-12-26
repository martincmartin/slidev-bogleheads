// What does each level want more or less than its own average? Each person's
// mean score over all the talks is taken off their scores, so a level that
// wants every talk more does not count as wanting each one more. For each talk:
// the mean of each level, less the level's own mean, and Foundational less
// Foundations + int., with p from a permutation of the people (not corrected,
// and corrected for all the talks by the largest difference in standard
// errors). Prints aggregates only. Usage, from the project root:
//   node tasks/2026-12-25-late-responses/evidence/relative-interest.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { seededRandom } from './scripts/level-differences.ts'
import { APPROACH_ANSWERS, INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

const ROUNDS = 20_000
const random = seededRandom(20261225)
const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length
const people = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) => {
  const scores = TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0)
  const own = mean(scores)
  return { level: approachIndexOf(row, rowIndex), own, relative: scores.map((score) => score - own) }
})
type Person = (typeof people)[number]
const levels = APPROACH_ANSWERS.map((_answer, level) => people.filter((person) => person.level === level))
const relativeOf = (group: readonly Person[], talk: number): number => mean(group.map((person) => person.relative[talk] ?? 0))
const signed = (value: number): string => `${value >= 0 ? '+' : ''}${value.toFixed(2)}`
console.log(`mean interest over all ${String(TALKS.length)} talks: ${levels.map((group, level) => `${APPROACH_ANSWERS[level]?.split(' — ')[0] ?? ''} ${mean(group.map((person) => person.own)).toFixed(2)}`).join(', ')}`)

const [first = [], second = []] = levels
const pool = [...first, ...second]
const gapsOf = (order: readonly Person[]): number[] => TALKS.map((_talk, talk) => relativeOf(order.slice(0, first.length), talk) - relativeOf(order.slice(first.length), talk))
const errors = TALKS.map((_talk, talk) => {
  const middle = relativeOf(pool, talk)
  return Math.sqrt((pool.reduce((sum, person) => sum + ((person.relative[talk] ?? 0) - middle) ** 2, 0) / (pool.length - 1)) * (1 / first.length + 1 / second.length))
})
const observed = gapsOf(pool)
const [alone, corrected] = [TALKS.map(() => 1), TALKS.map(() => 1)]
for (let round = 0; round < ROUNDS; round++) {
  const order = [...pool]
  for (let index = order.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1))
    const [one, two] = [order[index], order[other]]
    if (one && two) { order[index] = two; order[other] = one }
  }
  const gaps = gapsOf(order)
  const largest = Math.max(...gaps.map((gap, talk) => Math.abs(gap) / (errors[talk] ?? 1)))
  observed.forEach((gap, talk) => {
    if (Math.abs(gaps[talk] ?? 0) >= Math.abs(gap) - 1e-9) alone[talk] = (alone[talk] ?? 0) + 1
    if (largest >= Math.abs(gap) / (errors[talk] ?? 1) - 1e-9) corrected[talk] = (corrected[talk] ?? 0) + 1
  })
}
console.log('\nrelative to the own mean: F, F+I, MI, A | F less F+I, p, p corrected')
for (const talk of TALKS.map((_talk, index) => index).sort((a, b) => (observed[b] ?? 0) - (observed[a] ?? 0))) {
  console.log(`${(TALKS[talk]?.shortName ?? '').padEnd(24)} ${levels.map((group) => signed(relativeOf(group, talk))).join('  ')} | ${signed(observed[talk] ?? 0)}  ${((alone[talk] ?? 0) / (ROUNDS + 1)).toFixed(3)}  ${((corrected[talk] ?? 0) / (ROUNDS + 1)).toFixed(2)}`)
}
