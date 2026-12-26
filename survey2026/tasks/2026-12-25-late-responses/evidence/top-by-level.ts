// Would a ranking of the talks for each level say something sure? For each
// level, and for two joined groups: the most wanted talks, the 95% interval
// of each one's rank, and how often it is in the group's top five, over
// bootstraps of the group's people. Then how many of a group's top five are
// also in the top five of all, and of a same-size random draw of all the
// people. Then, for two splits into a more basic and a more advanced group:
// one permutation test of "which talks" (each person's own mean removed), and
// the difference on each talk that is in either top five, with p, also
// corrected for all 25 talks (largest difference in standard errors). Prints aggregates only. Usage, from the project root:
//   node tasks/2026-12-25-late-responses/evidence/top-by-level.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { seededRandom } from './scripts/level-differences.ts'
import { APPROACH_ANSWERS, APPROACH_QUESTION, INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { levelIndexOf } from './scripts/summarize.ts'

const ROUNDS = 10_000
const SHOWN = 8
const TOP = 5
const random = seededRandom(20261225)
interface Person { readonly level: number; readonly scores: Float64Array }
const people: Person[] = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) => {
  const level = APPROACH_ANSWERS.indexOf(row[APPROACH_QUESTION] ?? '')
  if (level < 0) throw new Error(`row ${String(rowIndex)}: unknown level`)
  return { level, scores: Float64Array.from(TALKS, (talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0) }
})
const name = (talk: number): string => TALKS[talk]?.shortName ?? ''
const meansOf = (group: readonly Person[]): number[] => TALKS.map((_talk, talk) => group.reduce((sum, person) => sum + (person.scores[talk] ?? 0), 0) / group.length)
const orderOf = (means: readonly number[]): number[] => TALKS.map((_talk, talk) => talk).sort((a, b) => (means[b] ?? 0) - (means[a] ?? 0))
const draw = (from: readonly Person[], size: number): Person[] => Array.from({ length: size }, () => from[Math.floor(random() * from.length)]).filter((person) => person !== undefined)
const quantile = (values: readonly number[], share: number): number => [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.floor(share * values.length))] ?? 0
const overlap = (first: readonly number[], second: readonly number[]): number => first.filter((talk) => second.includes(talk)).length

const topOfAll = orderOf(meansOf(people)).slice(0, TOP)
const groups: readonly (readonly [string, readonly number[]])[] = [
  ['Foundational', [0]], ['Foundations + int.', [1]], ['Mostly int.', [2]], ['Advanced', [3]], ['Foundational and Foundations + int.', [0, 1]], ['Mostly int. and Advanced', [2, 3]],
]
for (const [label, levels] of groups) {
  const group = people.filter((person) => levels.includes(person.level))
  const means = meansOf(group)
  const order = orderOf(means)
  const samples = Array.from({ length: ROUNDS }, () => meansOf(draw(group, group.length)))
  console.log(`\n# ${label}, ${String(group.length)} people\nscore  95% interval of the rank  in the top ${String(TOP)}`)
  for (const talk of order.slice(0, SHOWN)) {
    const ranks = samples.map((sample) => 1 + sample.filter((value) => value > (sample[talk] ?? 0)).length)
    console.log(`${name(talk).padEnd(22)} ${(means[talk] ?? 0).toFixed(2)}  ${String(quantile(ranks, 0.025))} to ${String(quantile(ranks, 0.975))}  ${(100 * ranks.filter((rank) => rank <= TOP).length / ROUNDS).toFixed(0)}%`)
  }
  const shared = overlap(order.slice(0, TOP), topOfAll)
  const byChance = Array.from({ length: ROUNDS }, () => overlap(orderOf(meansOf(draw(people, group.length))).slice(0, TOP), topOfAll))
  console.log(`shares ${String(shared)} of its top ${String(TOP)} with all; a random ${String(group.length)} of all share ${(byChance.reduce((a, b) => a + b, 0) / ROUNDS).toFixed(1)} on average, and ${(100 * byChance.filter((count) => count <= shared).length / ROUNDS).toFixed(0)}% share as few`)
}

const splits: readonly (readonly [string, readonly number[], readonly number[]])[] = [
  ['Foundational', [0], [3]], ['the two basic levels', [0, 1], [3]], ['the two basic levels, against both others', [0, 1], [2, 3]],
]
for (const [label, basic, advanced] of splits) {
  const lower = people.filter((person) => basic.includes(person.level))
  const upper = people.filter((person) => advanced.includes(person.level))
  const pool = [...lower, ...upper]
  const centred = new Map(pool.map((person) => { const own = person.scores.reduce((a, b) => a + b, 0) / person.scores.length; return [person, person.scores.map((score) => score - own)] }))
  const gaps = (order: readonly Person[], scoreOf: (person: Person) => Float64Array): number[] => TALKS.map((_talk, talk) => {
    let [first, second] = [0, 0]
    order.forEach((person, index) => { if (index < lower.length) first += scoreOf(person)[talk] ?? 0; else second += scoreOf(person)[talk] ?? 0 })
    return second / upper.length - first / lower.length
  })
  const raw = (person: Person): Float64Array => person.scores
  const own = (person: Person): Float64Array => centred.get(person) ?? person.scores
  const poolMeans = meansOf(pool)
  const errors = TALKS.map((_talk, talk) => Math.sqrt((pool.reduce((sum, person) => sum + ((person.scores[talk] ?? 0) - (poolMeans[talk] ?? 0)) ** 2, 0) / (pool.length - 1)) * (1 / lower.length + 1 / upper.length)))
  const squares = (values: readonly number[]): number => values.reduce((sum, value) => sum + value ** 2, 0)
  const observed = gaps(pool, raw)
  const observedWhich = squares(gaps(pool, own))
  const asLarge = TALKS.map(() => 0)
  const largest = TALKS.map(() => 0)
  let which = 0
  for (let round = 0; round < ROUNDS; round++) {
    const order = [...pool]
    for (let index = order.length - 1; index > 0; index--) { const other = Math.floor(random() * (index + 1)); const [a, b] = [order[index], order[other]]; if (a && b) { order[index] = b; order[other] = a } }
    if (squares(gaps(order, own)) >= observedWhich - 1e-9) which++
    const shuffled = gaps(order, raw)
    const most = Math.max(...shuffled.map((gap, talk) => Math.abs(gap) / (errors[talk] ?? 1)))
    observed.forEach((gap, talk) => {
      if (Math.abs(shuffled[talk] ?? 0) >= Math.abs(gap) - 1e-9) asLarge[talk] = (asLarge[talk] ?? 0) + 1
      if (most >= Math.abs(gap) / (errors[talk] ?? 1) - 1e-9) largest[talk] = (largest[talk] ?? 0) + 1
    })
  }
  const either = [...new Set([lower, upper].flatMap((group) => orderOf(meansOf(group)).slice(0, TOP)))].sort((a, b) => (observed[b] ?? 0) - (observed[a] ?? 0))
  console.log(`\n# ${label} (${String(lower.length)}) against ${advanced.length === 1 ? 'Advanced' : 'Mostly int. and Advanced'} (${String(upper.length)}): which talks, p = ${((which + 1) / (ROUNDS + 1)).toFixed(4)}`)
  for (const talk of either) console.log(`${name(talk).padEnd(22)} ${(observed[talk] ?? 0) >= 0 ? '+' : ''}${(observed[talk] ?? 0).toFixed(2)}  p = ${(((asLarge[talk] ?? 0) + 1) / (ROUNDS + 1)).toFixed(3)}  corrected for 25: ${(((largest[talk] ?? 0) + 1) / (ROUNDS + 1)).toFixed(2)}`)
}
