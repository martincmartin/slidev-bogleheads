// The two highlights of the favorites slide: is Withdrawal Rates wanted less
// at Advanced than at the other three levels together, and Roth Conversions
// less at Foundational? For each: the difference of the means, raw and with
// each person's own mean taken off, p from a permutation of the people, and how
// often the talk is not in the level's top six (ties count as in it), over
// bootstraps of the level. Prints aggregates only. Usage, from the project root:
//   node tasks/2026-12-25-late-responses/evidence/one-level-apart.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { seededRandom } from './scripts/level-differences.ts'
import { INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

const ROUNDS = 20_000
const TOP = 6
const random = seededRandom(20261225)
const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length
const people = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) => ({
  level: approachIndexOf(row, rowIndex),
  scores: TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0),
}))
for (const [shortName, label, level] of [['Withdrawal Rates', 'Advanced', 3], ['Roth Conversions', 'Foundational', 0]] as const) {
  const talk = TALKS.findIndex((each) => each.shortName === shortName)
  const inside = people.map((person) => person.level === level)
  const size = inside.filter(Boolean).length
  for (const [kind, values] of [['raw', people.map((person) => person.scores[talk] ?? 0)], ['relative', people.map((person) => (person.scores[talk] ?? 0) - mean(person.scores))]] as const) {
    const gap = (order: readonly number[]): number => mean(order.slice(0, size)) - mean(order.slice(size))
    const sorted = [...values.filter((_, index) => inside[index]), ...values.filter((_, index) => !inside[index])]
    const observed = gap(sorted)
    let asLarge = 0
    for (let round = 0; round < ROUNDS; round++) {
      for (let index = sorted.length - 1; index > 0; index--) { const other = Math.floor(random() * (index + 1)); const kept = sorted[index] ?? 0; sorted[index] = sorted[other] ?? 0; sorted[other] = kept }
      if (Math.abs(gap(sorted)) >= Math.abs(observed) - 1e-9) asLarge++
    }
    console.log(`${shortName}, ${label} (${String(size)}) less the other levels (${String(people.length - size)}), ${kind}: ${observed.toFixed(2)}, p = ${((asLarge + 1) / (ROUNDS + 1)).toFixed(4)}`)
  }
  const outside = (group: typeof people): boolean => { const totals = TALKS.map((_talk, index) => group.reduce((sum, person) => sum + (person.scores[index] ?? 0), 0)); return totals.filter((total) => total > (totals[talk] ?? 0)).length >= TOP }
  for (const each of [0, 1, 2, 3]) {
    const group = people.filter((person) => person.level === each)
    let out = 0
    for (let round = 0; round < ROUNDS / 4; round++) if (outside(group.map(() => group[Math.floor(random() * group.length)]).filter((person) => person !== undefined))) out++
    console.log(`   level ${String(each + 1)}: not in the top ${String(TOP)} in ${(400 * out / ROUNDS).toFixed(0)}% of the draws`)
  }
}
