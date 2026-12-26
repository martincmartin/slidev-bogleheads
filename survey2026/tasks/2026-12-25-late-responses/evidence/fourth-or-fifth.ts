// Is the cut after a level's fourth talk sure? For each level: the last talk on
// its list of four (with ties) against each talk of the next rank, over the
// same people: the difference of the totals, how many people prefer each, and
// p from an exact paired sign-flip test. Prints aggregates only. Usage, from
// the project root:
//   node tasks/2026-12-25-late-responses/evidence/fourth-or-fifth.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { APPROACH_ANSWERS, INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

const TOP = 4
const people = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) => ({
  level: approachIndexOf(row, rowIndex),
  scores: TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0),
}))
const name = (talk: number): string => TALKS[talk]?.shortName ?? ''

/** The share of all the sign flips whose sum is as far from 0 as the observed one. */
function exactP(differences: readonly number[]): number {
  const observed = Math.abs(differences.reduce((sum, value) => sum + value, 0))
  let sums = new Map([[0, 1]])
  for (const value of differences) {
    const next = new Map<number, number>()
    for (const [sum, share] of sums) for (const signed of [value, -value]) next.set(sum + signed, (next.get(sum + signed) ?? 0) + share / 2)
    sums = next
  }
  return [...sums].reduce((total, [sum, share]) => total + (Math.abs(sum) >= observed ? share : 0), 0)
}

APPROACH_ANSWERS.forEach((answer, level) => {
  const group = people.filter((person) => person.level === level)
  const totals = TALKS.map((_talk, talk) => group.reduce((sum, person) => sum + (person.scores[talk] ?? 0), 0))
  const rankOf = (talk: number): number => 1 + totals.filter((total) => total > (totals[talk] ?? 0)).length
  const talks = TALKS.map((_talk, talk) => talk).sort((one, other) => rankOf(one) - rankOf(other))
  const lastRank = Math.max(...talks.map(rankOf).filter((rank) => rank <= TOP))
  const nextRank = Math.min(...talks.map(rankOf).filter((rank) => rank > TOP))
  console.log(`\n# ${answer.split(' — ')[0] ?? ''}, ${String(group.length)} people`)
  for (const above of talks.filter((talk) => rankOf(talk) === lastRank)) for (const below of talks.filter((talk) => rankOf(talk) === nextRank)) {
    const differences = group.map((person) => (person.scores[above] ?? 0) - (person.scores[below] ?? 0))
    const count = (sign: number): string => String(differences.filter((value) => Math.sign(value) === sign).length)
    console.log(`${name(above)} (${String(totals[above])}) - ${name(below)} (${String(totals[below])}): ${count(1)} prefer the first, ${count(-1)} the second, ${count(0)} alike; p = ${exactP(differences).toFixed(2)}`)
  }
})
