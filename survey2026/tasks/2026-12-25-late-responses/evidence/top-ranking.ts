// How sure is the order of the most wanted talks? For each pair of the top
// ten: the difference of their mean scores, over the same people, its 95%
// interval (bootstrap of people), and p from a paired sign-flip test, also
// corrected for all the pairs of the top eight (Holm). And for each talk,
// the 95% interval of its rank, and how often it is first, and in the top
// five, over the bootstraps. Prints aggregates only. Usage, from the project
// root:
//   node tasks/2026-12-25-late-responses/evidence/top-ranking.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { seededRandom } from './scripts/level-differences.ts'
import { INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { levelIndexOf } from './scripts/summarize.ts'

const ROUNDS = 20_000
const SHOWN = 10
const TOP = 8
const random = seededRandom(20261225)
const people = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) =>
  Float64Array.from(TALKS, (talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0),
)
const count = people.length
const means = TALKS.map((_talk, talk) => people.reduce((sum, person) => sum + (person[talk] ?? 0), 0) / count)
const order = TALKS.map((_talk, talk) => talk).sort((a, b) => (means[b] ?? 0) - (means[a] ?? 0))
const name = (talk: number): string => TALKS[talk]?.shortName ?? ''

const samples = Array.from({ length: ROUNDS }, () => {
  const sum = new Float64Array(TALKS.length)
  for (let draw = 0; draw < count; draw++) {
    const person = people[Math.floor(random() * count)]
    if (person) for (let talk = 0; talk < sum.length; talk++) sum[talk] = (sum[talk] ?? 0) + (person[talk] ?? 0)
  }
  return sum.map((total) => total / count)
})
const quantile = (values: readonly number[], share: number): number =>
  [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.floor(share * values.length))] ?? 0

console.log(`${String(count)} people; scores 0 (unlikely) to 3 (definitely)\n\nrank  talk  score  95% interval of the rank  first  in the top five`)
const ranks = samples.map((sample) => TALKS.map((_talk, talk) => 1 + sample.reduce((above, value) => above + (value > (sample[talk] ?? 0) ? 1 : 0), 0)))
order.slice(0, SHOWN).forEach((talk, index) => {
  const own = ranks.map((round) => round[talk] ?? 0)
  const share = (most: number): string => `${(100 * own.filter((rank) => rank <= most).length / ROUNDS).toFixed(0)}%`
  console.log(`${String(index + 1).padStart(2)}  ${name(talk).padEnd(22)} ${(means[talk] ?? 0).toFixed(2)}  ${String(quantile(own, 0.025))} to ${String(quantile(own, 0.975))}  ${share(1)}  ${share(5)}`)
})

interface Pair { readonly above: number; readonly below: number; readonly difference: number; readonly low: number; readonly high: number; readonly p: number }
function pairOf(above: number, below: number): Pair {
  const differences = people.map((person) => (person[above] ?? 0) - (person[below] ?? 0))
  const observed = differences.reduce((sum, value) => sum + value, 0)
  const moved = differences.filter((value) => value !== 0)
  let asLarge = 0
  for (let round = 0; round < ROUNDS; round++) {
    let sum = 0
    for (const value of moved) sum += random() < 0.5 ? value : -value
    if (Math.abs(sum) >= Math.abs(observed) - 1e-9) asLarge++
  }
  const spread = samples.map((sample) => (sample[above] ?? 0) - (sample[below] ?? 0))
  return { above, below, difference: observed / count, low: quantile(spread, 0.025), high: quantile(spread, 0.975), p: (asLarge + 1) / (ROUNDS + 1) }
}
const top = order.slice(0, TOP)
const pairs = top.flatMap((above, index) => top.slice(index + 1).map((below) => pairOf(above, below)))
const byP = [...pairs].sort((a, b) => a.p - b.p)
let largest = 0
const holm = new Map(byP.map((pair, index) => { largest = Math.max(largest, Math.min(1, pair.p * (byP.length - index))); return [pair, largest] }))
console.log(`\nthe ${String(pairs.length)} pairs of the top ${String(TOP)}: difference [95% interval]  p  p corrected`)
for (const pair of pairs) console.log(`${name(pair.above).padEnd(20)} - ${name(pair.below).padEnd(20)} ${pair.difference.toFixed(2)} [${pair.low.toFixed(2)}, ${pair.high.toFixed(2)}]  ${pair.p.toFixed(3)}  ${(holm.get(pair) ?? 1).toFixed(2)}`)

// one test of "all eight are wanted alike": shuffle each person's eight scores
const spreadOf = (values: readonly number[]): number => { const middle = values.reduce((a, b) => a + b, 0) / values.length; return values.reduce((sum, value) => sum + (value - middle) ** 2, 0) }
for (const [label, talks] of [['top 8', top], ['2 to 8', top.slice(1)], ['3 to 8', top.slice(2)]] as const) {
  const observed = spreadOf(talks.map((talk) => means[talk] ?? 0))
  let asLarge = 0
  for (let round = 0; round < ROUNDS; round++) {
    const sums = new Array<number>(talks.length).fill(0)
    for (const person of people) {
      const own = talks.map((talk) => person[talk] ?? 0)
      for (let index = own.length - 1; index > 0; index--) { const other = Math.floor(random() * (index + 1)); const kept = own[index] ?? 0; own[index] = own[other] ?? 0; own[other] = kept }
      own.forEach((value, index) => { sums[index] = (sums[index] ?? 0) + value })
    }
    if (spreadOf(sums.map((sum) => sum / count)) >= observed - 1e-12) asLarge++
  }
  console.log(`all of ${label} wanted alike: p = ${((asLarge + 1) / (ROUNDS + 1)).toFixed(4)}`)
}
