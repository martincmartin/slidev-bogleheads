// Which talks skew to the advanced levels, which to the basic ones, and which
// to neither? The slope of a talk's score on the level (0 to 3), with a
// permutation test, a correction for the number of talks (the largest
// statistic of each shuffle), and a bootstrap interval. Prints aggregates
// only. Usage, from the project root:
//   node tasks/2026-12-25-late-responses/evidence/skew.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { seededRandom } from './scripts/level-differences.ts'
import { INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

const ROUNDS = 50_000
const BOOTSTRAPS = 10_000
const people = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) => ({
  level: approachIndexOf(row, rowIndex),
  scores: TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0),
}))
const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length
const slope = (levels: readonly number[], values: readonly number[]): number => {
  const [x, y] = [mean(levels), mean(values)]
  let product = 0; let squares = 0
  levels.forEach((level, k) => { product += (level - x) * ((values[k] ?? 0) - y); squares += (level - x) ** 2 })
  return squares === 0 ? 0 : product / squares
}
const random = seededRandom(20261227)
const SLIDE = new Set(['Taxes', 'Open Discussion', 'Withdrawal Rates', 'Roth Conversions', 'AI vs. Indexing', 'RMDs', 'Cybersecurity', 'Boglehead Basics'])

function analyse(members: typeof people): { name: string; correlation: number; change: number; p: number; corrected: number; correctedSlide: number; low: number; high: number }[] {
  const levels = members.map((person) => person.level)
  const middle = mean(levels)
  const centred = Float64Array.from(levels, (level) => level - middle)
  const levelSize = Math.sqrt(centred.reduce((sum, value) => sum + value ** 2, 0))
  // Each talk's scores as a unit vector, so that a dot product with the levels is a correlation.
  const units = TALKS.map((_talk, talk) => {
    const scores = members.map((person) => person.scores[talk] ?? 0)
    const y = mean(scores)
    const size = Math.sqrt(scores.reduce((sum, value) => sum + (value - y) ** 2, 0))
    return Float64Array.from(scores, (value) => (value - y) / size)
  })
  const correlation = (unit: Float64Array): number => { let sum = 0; for (let k = 0; k < unit.length; k++) sum += (centred[k] ?? 0) * (unit[k] ?? 0); return sum / levelSize }
  const observed = units.map(correlation)
  const alone = TALKS.map(() => 0); const all = TALKS.map(() => 0); const slide = TALKS.map(() => 0)
  for (let round = 0; round < ROUNDS; round++) {
    for (let k = centred.length - 1; k > 0; k--) {
      const other = Math.floor(random() * (k + 1)); const kept = centred[k] ?? 0
      centred[k] = centred[other] ?? 0; centred[other] = kept
    }
    const shuffled = units.map((unit) => Math.abs(correlation(unit)))
    const largest = Math.max(...shuffled)
    const largestSlide = Math.max(...shuffled.filter((_value, talk) => SLIDE.has(TALKS[talk]?.shortName ?? '')))
    observed.forEach((value, talk) => {
      const size = Math.abs(value) - 1e-12
      if ((shuffled[talk] ?? 0) >= size) alone[talk] = (alone[talk] ?? 0) + 1
      if (largest >= size) all[talk] = (all[talk] ?? 0) + 1
      if (largestSlide >= size) slide[talk] = (slide[talk] ?? 0) + 1
    })
  }
  const span = Math.max(...levels) - Math.min(...levels)
  const draws = TALKS.map((): number[] => [])
  for (let round = 0; round < BOOTSTRAPS; round++) {
    const sample = members.map(() => members[Math.floor(random() * members.length)] as (typeof members)[number])
    const sampleLevels = sample.map((person) => person.level)
    draws.forEach((list, talk) => { list.push(span * slope(sampleLevels, sample.map((person) => person.scores[talk] ?? 0))) })
  }
  return TALKS.map((talk, index) => {
    const list = (draws[index] ?? []).sort((a, b) => a - b)
    return {
      name: talk.shortName, correlation: observed[index] ?? 0,
      change: span * slope(levels, members.map((person) => person.scores[index] ?? 0)),
      p: ((alone[index] ?? 0) + 1) / (ROUNDS + 1), corrected: ((all[index] ?? 0) + 1) / (ROUNDS + 1), correctedSlide: ((slide[index] ?? 0) + 1) / (ROUNDS + 1),
      low: list[Math.floor(0.025 * BOOTSTRAPS)] ?? 0, high: list[Math.floor(0.975 * BOOTSTRAPS)] ?? 0,
    }
  }).sort((a, b) => a.p - b.p)
}

for (const [label, members] of [['all four levels', people], ['without Foundational', people.filter((person) => person.level > 0)]] as const) {
  const results = analyse(members)
  console.log(`\n# ${label} (${members.length} people): the change from the first to the last level on a fitted line (of 3), its 95% interval, and p`)
  results.forEach(({ name, change, low, high, p, corrected, correctedSlide }, rank) => {
    const slideText = SLIDE.has(name) ? `  corrected for the slide's 8: ${correctedSlide.toFixed(3)}` : ''
    console.log(`${name.padEnd(23)} ${change >= 0 ? '+' : ''}${change.toFixed(2)} [${low.toFixed(2)}, ${high.toFixed(2)}]  p = ${p.toFixed(4)}  FDR ${Math.min(1, ...results.slice(rank).map((other, k) => (other.p * results.length) / (rank + k + 1))).toFixed(2)}  corrected for 25: ${corrected.toFixed(3)}${slideText}`)
  })
}
