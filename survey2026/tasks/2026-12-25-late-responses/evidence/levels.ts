// Is "Three of four levels want the same talks" true for the 85 responses,
// and is there a better takeaway? Prints aggregates only. Usage, from the
// project root: node tasks/2026-12-25-late-responses/evidence/levels.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { agreement, seededRandom, type Respondent } from './scripts/level-differences.ts'
import { APPROACH_ANSWERS, INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

const ROUNDS = 20_000
const people: Respondent[] = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).map((row, rowIndex) => ({
  group: approachIndexOf(row, rowIndex),
  scores: TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0),
}))
const NAMES = ['Foundational', 'Found. + int.', 'Mostly int.', 'Advanced']
const random = seededRandom(20261226)
const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length
const shuffled = <T>(items: readonly T[]): T[] => {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1))
    ;[result[index], result[other]] = [result[other] as T, result[index] as T]
  }
  return result
}
const means = (members: readonly Respondent[]): number[] => TALKS.map((_talk, index) => mean(members.map((person) => person.scores[index] ?? 0)))
const groups = APPROACH_ANSWERS.map((_answer, index) => people.filter((person) => person.group === index))
const groupMeans = groups.map(means)
const at = (name: string): number => {
  const index = TALKS.findIndex((talk) => talk.shortName === name)
  if (index < 0) throw new Error(`no talk ${name}`)
  return index
}
// Each person's scores after the removal of their own mean: which talks, not how keen.
const pattern = people.map((person) => { const own = mean(person.scores); return person.scores.map((score) => score - own) })

console.log('# 1. Which talks: do the levels differ at all? (one test for the groups together)')
const between = (levels: readonly number[], members: readonly number[]): number => {
  let total = 0
  for (let talk = 0; talk < TALKS.length; talk++) {
    const sums = new Map<number, [number, number]>()
    members.forEach((person, k) => { const entry = sums.get(levels[k] ?? 0) ?? [0, 0]; entry[0] += pattern[person]?.[talk] ?? 0; entry[1]++; sums.set(levels[k] ?? 0, entry) })
    for (const [sum, count] of sums.values()) total += sum ** 2 / count
  }
  return total
}
const omnibus = (included: readonly number[]): number => {
  const members = people.flatMap((person, index) => (included.includes(person.group) ? [index] : []))
  const levels = members.map((index) => people[index]?.group ?? 0)
  const observed = between(levels, members)
  let atLeast = 0
  for (let round = 0; round < ROUNDS; round++) if (between(shuffled(levels), members) >= observed - 1e-9) atLeast++
  return (atLeast + 1) / (ROUNDS + 1)
}
console.log(`all four levels: p = ${omnibus([0, 1, 2, 3]).toFixed(4)}; the three larger levels: p = ${omnibus([1, 2, 3]).toFixed(4)}`)

console.log('\n# 2. Does the pattern shift step by step with the level? (sum over the talks of the squared trend)')
const trendOf = (levels: readonly number[], members: readonly number[]): number[] => {
  const middle = mean(levels)
  return TALKS.map((_talk, talk) => members.reduce((sum, person, k) => sum + ((levels[k] ?? 0) - middle) * (pattern[person]?.[talk] ?? 0), 0))
}
for (const included of [[0, 1, 2, 3], [1, 2, 3]]) {
  const members = people.flatMap((person, index) => (included.includes(person.group) ? [index] : []))
  const levels = members.map((index) => people[index]?.group ?? 0)
  const size = (order: readonly number[]): number => trendOf(order, members).reduce((sum, value) => sum + value ** 2, 0)
  const observed = size(levels)
  let atLeast = 0
  for (let round = 0; round < ROUNDS; round++) if (size(shuffled(levels)) >= observed - 1e-9) atLeast++
  console.log(`${included.length} levels: p = ${((atLeast + 1) / (ROUNDS + 1)).toFixed(4)}`)
}

console.log('\n# 3. Agreement against identical tastes: how often two random groups of "Mostly int." of these sizes agree as little')
for (const [first, second] of [[1, 3], [1, 2], [2, 3]] as const) {
  const observed = agreement(groupMeans[first] ?? [], groupMeans[second] ?? [])
  const pool = groups[2] ?? []
  const scale = Math.min(1, pool.length / ((groups[first]?.length ?? 0) + (groups[second]?.length ?? 0)))
  const sizes = [first, second].map((index) => Math.floor((groups[index]?.length ?? 0) * scale))
  let atMost = 0
  for (let round = 0; round < 4000; round++) {
    const mixed = shuffled(pool)
    if (agreement(means(mixed.slice(0, sizes[0])), means(mixed.slice(sizes[0], (sizes[0] ?? 0) + (sizes[1] ?? 0)))) <= observed) atMost++
  }
  console.log(`${NAMES[first]} vs ${NAMES[second]}: agreement ${observed.toFixed(2)}; identical tastes (sizes ${sizes.join(' and ')}) agree this little ${(100 * atMost / 4000).toFixed(1)}% of the time`)
}

console.log('\n# 4. Withdrawal Rates minus Roth Conversions, by level, and its trend')
const contrast = (one: number, other: number): number[] => people.map((person) => (person.scores[one] ?? 0) - (person.scores[other] ?? 0))
const allLevels = people.map((person) => person.group)
const covariance = (levels: readonly number[], values: readonly number[]): number => { const middle = mean(levels); return levels.reduce((sum, level, k) => sum + (level - middle) * (values[k] ?? 0), 0) }
const sdOf = (values: readonly number[]): number => Math.sqrt(mean(values.map((value) => (value - mean(values)) ** 2)))
const difference = contrast(at('Withdrawal Rates'), at('Roth Conversions'))
groups.forEach((_members, index) => { console.log(`  ${NAMES[index]}: ${mean(difference.filter((_value, k) => people[k]?.group === index)).toFixed(2)}`) })
const trendShare = (values: readonly number[]): number => {
  const observed = Math.abs(covariance(allLevels, values))
  let atLeast = 0
  for (let round = 0; round < ROUNDS; round++) if (Math.abs(covariance(shuffled(allLevels), values)) >= observed - 1e-9) atLeast++
  return (atLeast + 1) / (ROUNDS + 1)
}
console.log(`trend: p = ${trendShare(difference).toFixed(5)}`)
const without = people.flatMap((person, k) => (person.group === 0 ? [] : [k]))
{
  const levels = without.map((k) => allLevels[k] ?? 0); const values = without.map((k) => difference[k] ?? 0)
  const observed = Math.abs(covariance(levels, values)); let atLeast = 0
  for (let round = 0; round < ROUNDS; round++) if (Math.abs(covariance(shuffled(levels), values)) >= observed - 1e-9) atLeast++
  console.log(`trend without Foundational: p = ${((atLeast + 1) / (ROUNDS + 1)).toFixed(4)}`)
}
// Corrected for a choice among all pairs of the seven most wanted talks: the largest correlation of any pair in each shuffle.
const ranked = TALKS.map((_talk, index) => index).sort((a, b) => mean(people.map((p) => p.scores[b] ?? 0)) - mean(people.map((p) => p.scores[a] ?? 0)))
for (const [label, set] of [['the four most wanted talks', ranked.slice(0, 4)], ['the seven most wanted talks', ranked.slice(0, 7)], ['all 25 talks', ranked]] as const) {
  const pairs = set.flatMap((one, k) => set.slice(k + 1).map((other) => contrast(one, other)))
  const scaled = pairs.map((values) => ({ values, sd: sdOf(values) }))
  const largest = (levels: readonly number[]): number => Math.max(...scaled.map(({ values, sd }) => Math.abs(covariance(levels, values)) / sd))
  const observed = Math.abs(covariance(allLevels, difference)) / sdOf(difference)
  const rounds = 4000; let atLeast = 0
  for (let round = 0; round < rounds; round++) if (largest(shuffled(allLevels)) >= observed - 1e-9) atLeast++
  console.log(`corrected for every pair of ${label} (${pairs.length} pairs): p = ${((atLeast + 1) / (rounds + 1)).toFixed(4)}; its rank among them: ${1 + scaled.filter(({ values, sd }) => Math.abs(covariance(allLevels, values)) / sd > observed + 1e-9).length}`)
}

console.log('\n# 5. How sure is "taxes first" at each level? Bootstrap: share of resamples')
groups.forEach((members, index) => {
  let first = 0; let topThree = 0; let discussionTopThree = 0
  const rounds = 4000
  for (let round = 0; round < rounds; round++) {
    const sample = means(members.map(() => members[Math.floor(random() * members.length)] as Respondent))
    const rankOf = (talk: number): number => 1 + sample.filter((value) => value > (sample[talk] ?? 0) + 1e-9).length
    if (rankOf(at('Taxes')) === 1) first++
    if (rankOf(at('Taxes')) <= 3) topThree++
    if (rankOf(at('Open Discussion')) <= 3) discussionTopThree++
  }
  console.log(`${NAMES[index]}: taxes first ${(100 * first / rounds).toFixed(0)}%, taxes in the top three ${(100 * topThree / rounds).toFixed(0)}%, open discussion in the top three ${(100 * discussionTopThree / rounds).toFixed(0)}%`)
})

console.log("\n# 6. Does one list serve every level? Mean interest in everyone's top 4 and 5, against the level's own top 4 and 5")
for (const count of [4, 5]) {
  groupMeans.forEach((values, index) => {
    const shared = mean(ranked.slice(0, count).map((talk) => values[talk] ?? 0))
    const own = mean([...values].sort((a, b) => b - a).slice(0, count))
    console.log(`top ${count}, ${NAMES[index]}: ${shared.toFixed(2)} of ${own.toFixed(2)} (${(100 * shared / own).toFixed(0)}%)`)
  })
}
