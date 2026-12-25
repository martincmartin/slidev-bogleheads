// The analyses of the 85-response CSV that `pnpm level-differences` does not
// have. Prints aggregates only. Usage, from the project root:
//   node tasks/2026-12-25-late-responses/evidence/reanalysis.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { permutationShare, seededRandom, type Respondent } from './scripts/level-differences.ts'
import { APPROACH_ANSWERS, INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

const EARLY = 58 // The responses in the CSV of 2026-11-20: the first rows.
const ROUNDS = 20_000
const rows = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8'))
const people: Respondent[] = rows.map((row, rowIndex) => ({
  group: approachIndexOf(row, rowIndex),
  scores: TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0),
}))
const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length
const sd = (values: readonly number[]): number =>
  Math.sqrt(values.reduce((sum, value) => sum + (value - mean(values)) ** 2, 0) / (values.length - 1))
const column = (members: readonly Respondent[], talk: number): number[] => members.map((person) => person.scores[talk] ?? 0)
const random = seededRandom(20261225)

/** Two-sided paired test: flip the sign of each respondent's difference at random. */
function pairedShare(differences: readonly number[]): number {
  const observed = Math.abs(mean(differences))
  let atLeast = 0
  for (let round = 0; round < ROUNDS; round++) {
    if (Math.abs(mean(differences.map((value) => (random() < 0.5 ? value : -value)))) >= observed - 1e-12) atLeast++
  }
  return (atLeast + 1) / (ROUNDS + 1)
}

console.log(`# Ranking over all ${people.length}, and the paired test of each talk against the next one`)
const ranked = TALKS.map((talk, index) => ({ talk, index, score: mean(column(people, index)) })).sort((a, b) => b.score - a.score)
ranked.forEach((entry, rank) => {
  const next = ranked[rank + 1]
  let text = ''
  if (next !== undefined) {
    const differences = people.map((person) => (person.scores[entry.index] ?? 0) - (person.scores[next.index] ?? 0))
    text = `next: gap ${mean(differences).toFixed(3)}, p = ${pairedShare(differences).toFixed(2)}`
  }
  console.log(`${String(rank + 1).padStart(2)} ${entry.talk.shortName.padEnd(22)} ${entry.score.toFixed(3)}  se ${(sd(column(people, entry.index)) / Math.sqrt(people.length)).toFixed(2)}  ${text}`)
})

console.log('\n# Selected pairs of talks, paired test over all respondents')
const at = (name: string): number => {
  const index = TALKS.findIndex((talk) => talk.shortName === name)
  if (index < 0) throw new Error(`no talk ${name}`)
  return index
}
for (const [one, other] of [
  ['Roth Conversions', 'Withdrawal Rates'],
  ['Open Discussion', 'Withdrawal Rates'],
  ['Open Discussion', 'AI vs. Indexing'],
  ['Withdrawal Rates', 'AI vs. Indexing'],
  ['Roth Conversions', 'AI vs. Indexing'],
  ['AI vs. Indexing', 'Medicare'],
  ['RMDs', 'Medicare'],
  ['Taxes', 'Open Discussion'],
] as const) {
  const differences = people.map((person) => (person.scores[at(one)] ?? 0) - (person.scores[at(other)] ?? 0))
  console.log(`${one} - ${other}: ${mean(differences).toFixed(3)}, p = ${pairedShare(differences).toFixed(4)}`)
}

const pattern = (left: readonly number[], right: readonly number[]): number => {
  const gaps = left.map((value, index) => value - (right[index] ?? 0))
  const offset = mean(gaps)
  return gaps.reduce((sum, gap) => sum + (gap - offset) ** 2, 0)
}
const groups = APPROACH_ANSWERS.map((_answer, index) => people.filter((person) => person.group === index))
const NAMES = ['Foundational', 'Found. + int.', 'Mostly int.', 'Advanced']
console.log('\n# Which talks: each pair of levels, three seeds with 200,000 rounds each (limit 0.05 / 6 = 0.0083)')
for (let first = 0; first < 4; first++) {
  for (let second = first + 1; second < 4; second++) {
    const shares = [1, 2, 3].map((seed) =>
      permutationShare(groups[first] ?? [], groups[second] ?? [], pattern, 200_000, seededRandom(seed)).toFixed(4),
    )
    console.log(`${NAMES[first]} vs ${NAMES[second]}: p = ${shares.join(', ')}`)
  }
}

console.log('\n# The talks behind Found. + int. vs Advanced, and Foundational vs Advanced: gap, and its p for that talk alone')
for (const first of [0, 1]) {
  const left = groups[first] ?? []
  const right = groups[3] ?? []
  const offset = mean(TALKS.map((_talk, index) => mean(column(left, index)) - mean(column(right, index))))
  console.log(`${NAMES[first]} minus Advanced (mean gap ${offset.toFixed(2)}):`)
  const gaps = TALKS.map((talk, index) => ({
    talk, gap: mean(column(left, index)) - mean(column(right, index)),
    p: permutationShare(left, right, (a, b) => Math.abs((a[index] ?? 0) - (b[index] ?? 0)), ROUNDS, random),
  })).sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap))
  for (const { talk, gap, p } of gaps.slice(0, 8)) console.log(`  ${talk.shortName.padEnd(22)} ${gap.toFixed(2)}  p = ${p.toFixed(4)}`)
}

console.log('\n# Trend with level (covariance, permutation of the levels); limit for one of 25 talks: 0.002')
const levels = people.map((person) => person.group)
const covariance = (order: readonly number[], scores: readonly number[]): number => {
  const middle = mean(order)
  return order.reduce((sum, level, index) => sum + (level - middle) * (scores[index] ?? 0), 0)
}
TALKS.map((talk, index) => {
  const scores = column(people, index)
  const observed = covariance(levels, scores)
  const shuffled = [...levels]
  let atLeast = 0
  for (let round = 0; round < ROUNDS; round++) {
    for (let k = shuffled.length - 1; k > 0; k--) {
      const other = Math.floor(random() * (k + 1))
      ;[shuffled[k], shuffled[other]] = [shuffled[other] ?? 0, shuffled[k] ?? 0]
    }
    if (Math.abs(covariance(shuffled, scores)) >= Math.abs(observed) - 1e-12) atLeast++
  }
  return { talk, rises: observed > 0, p: (atLeast + 1) / (ROUNDS + 1) }
})
  .sort((a, b) => a.p - b.p)
  .slice(0, 9)
  .forEach(({ talk, rises, p }) => { console.log(`${talk.shortName.padEnd(22)} ${rises ? 'rises' : 'falls'}  p = ${p.toFixed(4)}`) })

console.log(`\n# Early (first ${EARLY}) against late (${people.length - EARLY}) respondents`)
const early = people.slice(0, EARLY)
const late = people.slice(EARLY)
console.log(`levels, early: ${groups.map((_g, i) => early.filter((p) => p.group === i).length).join(', ')}; late: ${groups.map((_g, i) => late.filter((p) => p.group === i).length).join(', ')}`)
console.log(`which talks: p = ${permutationShare(early, late, pattern, ROUNDS, random).toFixed(3)}; overall level: p = ${permutationShare(early, late, (a, b) => Math.abs(mean(a) - mean(b)), ROUNDS, random).toFixed(3)}`)
