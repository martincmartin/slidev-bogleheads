// Which level is each level closest to? The agreement of two groups is the
// correlation of their mean scores over the 25 talks. A small group agrees
// less because of noise alone, so each comparison cuts the larger group to
// the size of the smaller one, many times. Prints aggregates only. Usage,
// from the project root:
//   node tasks/2026-12-25-late-responses/evidence/closeness.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { seededRandom } from './scripts/level-differences.ts'
import { INTEREST_LEVELS, TALKS, interestColumn } from './lib/survey-form.ts'
import { approachIndexOf, levelIndexOf } from './scripts/summarize.ts'

type Person = readonly number[]
const ROUNDS = 20_000
const NAMES = ['Foundational', 'Foundations + int.', 'Mostly int.', 'Advanced']
const levels: Person[][] = NAMES.map(() => [])
csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')).forEach((row, rowIndex) => {
  const scores = TALKS.map((talk) => INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]?.score ?? 0)
  levels[approachIndexOf(row, rowIndex)]?.push(scores)
})
const random = seededRandom(20261228)

function means(group: readonly Person[]): number[] {
  return TALKS.map((_talk, talk) => group.reduce((sum, person) => sum + (person[talk] ?? 0), 0) / group.length)
}
function correlation(one: readonly number[], other: readonly number[]): number {
  const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length
  const [oneMean, otherMean] = [mean(one), mean(other)]
  let product = 0
  let oneSquares = 0
  let otherSquares = 0
  one.forEach((value, index) => {
    const [x, y] = [value - oneMean, (other[index] ?? 0) - otherMean]
    product += x * y
    oneSquares += x * x
    otherSquares += y * y
  })
  return product / Math.sqrt(oneSquares * otherSquares)
}
/** `count` people of `group`, without replacement. */
function sample(group: readonly Person[], count: number): Person[] {
  const people = [...group]
  for (let index = 0; index < count; index++) {
    const other = index + Math.floor(random() * (people.length - index))
    const kept = people[index] as Person
    people[index] = people[other] as Person
    people[other] = kept
  }
  return people.slice(0, count)
}
const quantile = (sorted: readonly number[], share: number): string => (sorted[Math.floor(share * sorted.length)] ?? 0).toFixed(2)

console.log('# Agreement, all people')
levels.forEach((one, index) => {
  levels.slice(index + 1).forEach((other, offset) => {
    console.log(`${NAMES[index] ?? ''} / ${NAMES[index + 1 + offset] ?? ''}: ${correlation(means(one), means(other)).toFixed(2)}`)
  })
})

/** Is `target` closer to `large` than to `small`, with `large` cut to the size of `small`? */
function compare(target: number, small: number, large: number): void {
  const [targetGroup, smallGroup, largeGroup] = [levels[target] ?? [], levels[small] ?? [], levels[large] ?? []]
  const targetMeans = means(targetGroup)
  const withSmall = correlation(targetMeans, means(smallGroup))
  const draws = Array.from({ length: ROUNDS }, () => correlation(targetMeans, means(sample(largeGroup, smallGroup.length)))).sort((one, other) => one - other)
  const below = draws.filter((value) => value <= withSmall).length / ROUNDS
  console.log(`\n# ${NAMES[target] ?? ''}: ${NAMES[small] ?? ''} (${String(smallGroup.length)}) agrees ${withSmall.toFixed(2)}; ${String(smallGroup.length)} random people of ${NAMES[large] ?? ''} agree ${quantile(draws, 0.5)} [${quantile(draws, 0.025)}, ${quantile(draws, 0.975)}], and ${(100 * below).toFixed(1)}% of the draws agree as little as ${NAMES[small] ?? ''}`)
}
compare(1, 0, 2) // Foundations + int.: closer to Foundational or to Mostly int.?
compare(3, 1, 2) // Advanced: closer to Foundations + int. or to Mostly int.?
compare(0, 1, 2) // Foundational: closer to Foundations + int. or to Mostly int.?

// Mostly int.: closer to Advanced or to Foundations + int.? Both have 17 people, so shuffle them between the two groups.
const [foundations, mostly, advanced] = [levels[1] ?? [], means(levels[2] ?? []), levels[3] ?? []]
const lead = (one: readonly Person[], other: readonly Person[]): number => correlation(mostly, means(one)) - correlation(mostly, means(other))
const observed = lead(advanced, foundations)
let asLarge = 0
for (let round = 0; round < ROUNDS; round++) {
  const shuffled = sample([...advanced, ...foundations], advanced.length + foundations.length)
  if (Math.abs(lead(shuffled.slice(0, advanced.length), shuffled.slice(advanced.length))) >= Math.abs(observed) - 1e-12) asLarge++
}
console.log(`\n# Mostly int.: Advanced agrees ${observed.toFixed(2)} more than Foundations + int., p = ${((asLarge + 1) / (ROUNDS + 1)).toFixed(3)}`)
