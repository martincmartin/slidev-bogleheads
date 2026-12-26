// The top five of each level when talks within noise of each other are tied,
// for several thresholds. A tie group starts at the best talk that is not in a
// group yet, and holds each next talk, in order of score, until one is below
// the group's first talk with p < threshold (exact paired sign-flip test, over
// the level's people, not corrected). The talks of a group share its first
// rank. Prints aggregates only. Usage, from the project root:
//   node tasks/2026-12-25-late-responses/evidence/tied-within-noise.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { APPROACH_ANSWERS, INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

const TOP = 5
const THRESHOLDS = [0.05, 0.1, 0.2, 0.3, 0.4, 0.5]
const people = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) => ({
  level: approachIndexOf(row, rowIndex),
  scores: TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0),
}))
type People = typeof people
const name = (talk: number): string => TALKS[talk]?.shortName ?? ''
const totalsOf = (group: People): number[] => TALKS.map((_talk, talk) => group.reduce((sum, person) => sum + (person.scores[talk] ?? 0), 0))

/** The share of all the sign flips whose sum is as far from 0 as the observed one. */
function exactP(group: People, above: number, below: number): number {
  const differences = group.map((person) => (person.scores[above] ?? 0) - (person.scores[below] ?? 0))
  const observed = Math.abs(differences.reduce((sum, value) => sum + value, 0))
  let sums = new Map([[0, 1]])
  for (const value of differences) {
    if (value === 0) continue
    const next = new Map<number, number>()
    for (const [sum, share] of sums) for (const signed of [value, -value]) next.set(sum + signed, (next.get(sum + signed) ?? 0) + share / 2)
    sums = next
  }
  return [...sums].reduce((total, [sum, share]) => total + (Math.abs(sum) >= observed ? share : 0), 0)
}

const all: readonly (readonly [string, People])[] = [
  ...APPROACH_ANSWERS.map((answer, level) => [answer.split(' — ')[0] ?? '', people.filter((person) => person.level === level)] as const),
  ['Everyone', people],
]
for (const [label, group] of all) {
  const totals = totalsOf(group)
  const order = TALKS.map((_talk, talk) => talk).sort((one, other) => (totals[other] ?? 0) - (totals[one] ?? 0))
  const leader = order[0] ?? 0
  console.log(`\n# ${label}, ${String(group.length)} people\np against the first: ${order.slice(1, 14).map((talk) => `${name(talk)} ${exactP(group, leader, talk).toFixed(2)}`).join(', ')}`)
  for (const threshold of THRESHOLDS) {
    const groups: number[][] = []
    for (const talk of order) {
      const current = groups.at(-1)
      const first = current?.[0]
      if (current === undefined || first === undefined || exactP(group, first, talk) < threshold) groups.push([talk])
      else current.push(talk)
    }
    let rank = 1
    const parts: string[] = []
    for (const tied of groups) {
      if (rank > TOP) break
      parts.push(`${String(rank)}. ${tied.map(name).join(' = ')}`)
      rank += tied.length
    }
    console.log(`p < ${threshold.toFixed(2)}, ${String(rank - 1)} talks: ${parts.join(' | ')}`)
    // Ties do not carry over: how sure is each cut for the nearest pair across it?
    const cuts = groups.slice(1).flatMap((next, index) => {
      const last = groups[index]?.at(-1)
      const first = next[0]
      return last === undefined || first === undefined ? [] : [`${name(last)} / ${name(first)} ${exactP(group, last, first).toFixed(2)}`]
    })
    console.log(`    nearest pair across each cut: ${cuts.slice(0, parts.length - 1).join(', ') || '-'}`)
  }
}
