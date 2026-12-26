// The ten most wanted talks of the two basic levels together and of Advanced,
// with exact ties sharing a rank. For each talk: the total score, the mean,
// and the talks of the list below it that it clearly beats (paired sign-flip
// test, p < 0.05, not corrected; and the count after Holm's correction for all
// the pairs of the list). Prints aggregates only. Usage, from the project root:
//   node tasks/2026-12-25-late-responses/evidence/ties-by-level.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { seededRandom } from './scripts/level-differences.ts'
import { INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

const ROUNDS = 20_000
const SHOWN = 10
const random = seededRandom(20261225)
const people = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) => ({
  level: approachIndexOf(row, rowIndex),
  scores: TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0),
}))
const name = (talk: number): string => TALKS[talk]?.shortName ?? ''

for (const [label, levels] of [['Foundational and Foundations + int.', [0, 1]], ['Advanced', [3]]] as const) {
  const group = people.filter((person) => levels.some((level) => level === person.level))
  const totals = TALKS.map((_talk, talk) => group.reduce((sum, person) => sum + (person.scores[talk] ?? 0), 0))
  const rankOf = (talk: number): number => 1 + totals.filter((total) => total > (totals[talk] ?? 0)).length
  const list = TALKS.map((_talk, talk) => talk).sort((a, b) => (totals[b] ?? 0) - (totals[a] ?? 0)).filter((talk) => rankOf(talk) <= SHOWN)
  const pValue = (above: number, below: number): number => {
    const moved = group.map((person) => (person.scores[above] ?? 0) - (person.scores[below] ?? 0)).filter((value) => value !== 0)
    const observed = Math.abs(moved.reduce((sum, value) => sum + value, 0))
    let asLarge = 0
    for (let round = 0; round < ROUNDS; round++) {
      let sum = 0
      for (const value of moved) sum += random() < 0.5 ? value : -value
      if (Math.abs(sum) >= observed) asLarge++
    }
    return (asLarge + 1) / (ROUNDS + 1)
  }
  const pairs = list.flatMap((above, index) => list.slice(index + 1).map((below) => ({ above, below, p: pValue(above, below) })))
  let largest = 0
  const corrected = [...pairs].sort((a, b) => a.p - b.p).map((pair, index) => { largest = Math.max(largest, pair.p * (pairs.length - index)); return { ...pair, p: largest } })
  console.log(`\n# ${label}, ${String(group.length)} people`)
  for (const talk of list) {
    const clear = pairs.filter((pair) => pair.above === talk && pair.p < 0.05)
    console.log(`${String(rankOf(talk)).padStart(2)}  ${name(talk).padEnd(22)} total ${String(totals[talk])}  mean ${((totals[talk] ?? 0) / group.length).toFixed(2)}  beats: ${clear.map((pair) => `${name(pair.below)} (${pair.p.toFixed(3)})`).join(', ') || '-'}`)
  }
  console.log(`pairs ${String(pairs.length)}: p < 0.05 for ${String(pairs.filter((pair) => pair.p < 0.05).length)}, after Holm for ${String(corrected.filter((pair) => pair.p < 0.05).length)}`)
}
