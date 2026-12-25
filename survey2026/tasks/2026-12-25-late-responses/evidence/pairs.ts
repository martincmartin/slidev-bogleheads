// Which pairs of talks separate by level: for each of the 300 pairs, the
// correlation of a person's difference in score with the level, a permutation
// test, and a correction for all pairs (the largest statistic of each
// shuffle). Prints aggregates only. Usage, from the project root:
//   node tasks/2026-12-25-late-responses/evidence/pairs.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { seededRandom } from './scripts/level-differences.ts'
import { INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

const ROUNDS = 10_000
const SHOWN = 8
const people = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) => ({
  level: approachIndexOf(row, rowIndex),
  scores: TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0),
}))

/** The values less their mean, scaled to length 1: the dot product of two such vectors is a correlation. */
function unit(values: readonly number[]): Float64Array {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  const size = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0))
  return Float64Array.from(values, (value) => (value - mean) / size)
}
function dot(one: Float64Array, other: Float64Array): number {
  let sum = 0
  for (let index = 0; index < one.length; index++) sum += (one[index] ?? 0) * (other[index] ?? 0)
  return sum
}

for (const [label, members] of [
  ['all four levels', people],
  ['without Foundational', people.filter((person) => person.level > 0)],
] as const) {
  const random = seededRandom(9)
  const levels = unit(members.map((person) => person.level))
  const pairs = TALKS.flatMap((one, oneIndex) =>
    TALKS.slice(oneIndex + 1).map((other, offset) => {
      const otherIndex = oneIndex + 1 + offset
      const lead = unit(members.map((person) => (person.scores[oneIndex] ?? 0) - (person.scores[otherIndex] ?? 0)))
      return { name: `${one.shortName} / ${other.shortName}`, lead, size: Math.abs(dot(levels, lead)) }
    }),
  ).sort((one, other) => other.size - one.size)
  const shown = pairs.slice(0, SHOWN).map((pair) => ({ pair, alone: 0, corrected: 0 }))
  for (let round = 0; round < ROUNDS; round++) {
    for (let index = levels.length - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1))
      const kept = levels[index] ?? 0
      levels[index] = levels[other] ?? 0
      levels[other] = kept
    }
    const sizes = pairs.map((pair) => Math.abs(dot(levels, pair.lead)))
    const largest = Math.max(...sizes)
    shown.forEach((entry, index) => {
      if ((sizes[index] ?? 0) >= entry.pair.size - 1e-12) entry.alone++
      if (largest >= entry.pair.size - 1e-12) entry.corrected++
    })
  }
  const share = (count: number): string => ((count + 1) / (ROUNDS + 1)).toFixed(4)
  console.log(`\n# ${label} (${String(members.length)} people), the ${String(SHOWN)} largest of ${String(pairs.length)} pairs`)
  for (const { pair, alone, corrected } of shown) {
    console.log(`${pair.name.padEnd(40)} r = ${pair.size.toFixed(3)}  p = ${share(alone)}  corrected for all pairs: ${share(corrected)}`)
  }
}
