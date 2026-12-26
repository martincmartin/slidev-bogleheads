// Do the preferred-level groups want different talks, or the same talks?
// Tests each claim against chance, with groups this small. Reads the CSV and
// prints aggregates only: group sizes, mean scores and test results, no row
// and no free text.
// See tasks/2026-11-17-level-differences/.
// Usage: node scripts/level-differences.ts <survey.csv> [--rounds N]

import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { csvParse } from 'd3-dsv'
import { approachName } from '../lib/labels.ts'
import {
  APPROACH_ANSWERS,
  INTEREST_LEVELS,
  TALKS,
  interestColumn,
} from '../lib/survey-form.ts'
import { approachIndexOf, levelIndexOf, type Row } from './summarize.ts'

const USAGE =
  'usage: node scripts/level-differences.ts <survey.csv> [--rounds N]'
// The group names, as on the slides.
const GROUP_NAMES = APPROACH_ANSWERS.map(approachName)
// The width of a group's column in the table of means.
const COLUMN_WIDTH = Math.max(16, ...GROUP_NAMES.map((name) => name.length + 2))
const TOP = 5

/**
 * One respondent: the index of their approach, and their score for each talk in
 * TALKS order.
 */
export interface Respondent {
  readonly group: number
  readonly scores: readonly number[]
}

/**
 * The respondents of the CSV's rows. Throws, as summarize.ts does, on an answer
 * that the form does not declare.
 */
function respondents(rows: readonly Row[]): Respondent[] {
  return rows.map((row, rowIndex) => ({
    group: approachIndexOf(row, rowIndex),
    scores: TALKS.map(
      (talk) =>
        INTEREST_LEVELS[levelIndexOf(row, interestColumn(talk.topic), rowIndex)]
          ?.score ?? 0,
    ),
  }))
}

/** The mean score of each talk over `members`. */
function talkMeans(members: readonly Respondent[]): number[] {
  return TALKS.map(
    (_talk, index) =>
      members.reduce((sum, member) => sum + (member.scores[index] ?? 0), 0) /
      members.length,
  )
}

function mean(values: readonly number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

/**
 * How differently two groups spread their interest over the talks, after
 * removing the difference in overall level.
 */
function patternDifference(
  left: readonly number[],
  right: readonly number[],
): number {
  const gaps = left.map((value, index) => value - (right[index] ?? 0))
  const offset = mean(gaps)
  return gaps.reduce((sum, gap) => sum + (gap - offset) ** 2, 0)
}

/** The difference in mean score over all talks. */
function levelDifference(
  left: readonly number[],
  right: readonly number[],
): number {
  return Math.abs(mean(left) - mean(right))
}

/**
 * The share of random relabellings of the two groups' members that give a
 * difference at least as large as the real one (a permutation test).
 * `random` returns numbers in [0, 1). NaN if a group is empty.
 */
export function permutationShare(
  first: readonly Respondent[],
  second: readonly Respondent[],
  difference: (left: readonly number[], right: readonly number[]) => number,
  rounds: number,
  random: () => number,
): number {
  const observed = difference(talkMeans(first), talkMeans(second))
  // An empty group has no means: no round could count, and 1 / (rounds + 1)
  // would look like a strong result.
  if (Number.isNaN(observed)) return Number.NaN
  const pool = [...first, ...second]
  let atLeast = 0
  for (let round = 0; round < rounds; round++) {
    shuffle(pool, random)
    const shuffled = difference(
      talkMeans(pool.slice(0, first.length)),
      talkMeans(pool.slice(first.length)),
    )
    if (shuffled >= observed - 1e-12) atLeast++
  }
  return (atLeast + 1) / (rounds + 1)
}

/**
 * How alike two groups' interest is across the talks: the correlation of their
 * mean scores, from -1 to 1.
 */
export function agreement(
  left: readonly number[],
  right: readonly number[],
): number {
  const leftMean = mean(left)
  const rightMean = mean(right)
  let product = 0
  let leftSquares = 0
  let rightSquares = 0
  left.forEach((value, index) => {
    const other = (right[index] ?? 0) - rightMean
    product += (value - leftMean) * other
    leftSquares += (value - leftMean) ** 2
    rightSquares += other ** 2
  })
  return product / Math.sqrt(leftSquares * rightSquares)
}

/**
 * The share of random shuffles of `left`'s talks whose agreement with `right`
 * is at least the real one: unrelated tastes. NaN if a group gives each talk
 * the same mean.
 */
export function unrelatedShare(
  left: readonly number[],
  right: readonly number[],
  rounds: number,
  random: () => number,
): number {
  const observed = agreement(left, right)
  // A group that gives each talk the same mean has no correlation.
  if (Number.isNaN(observed)) return Number.NaN
  const shuffled = [...left]
  let atLeast = 0
  for (let round = 0; round < rounds; round++) {
    shuffle(shuffled, random)
    if (agreement(shuffled, right) >= observed - 1e-12) atLeast++
  }
  return (atLeast + 1) / (rounds + 1)
}

/**
 * The median agreement of two disjoint random subgroups of `same`, of the
 * given sizes: what identical tastes give with groups this small. If the
 * sizes do not fit in `same`, both shrink in proportion, which lowers the
 * yardstick.
 */
function identicalAgreement(
  same: readonly Respondent[],
  sizes: readonly [number, number],
  rounds: number,
  random: () => number,
): number {
  const scale = Math.min(1, same.length / (sizes[0] + sizes[1]))
  const [first, second] = sizes.map((size) =>
    Math.max(2, Math.floor(size * scale)),
  )
  const pool = [...same]
  const results: number[] = []
  for (let round = 0; round < rounds; round++) {
    shuffle(pool, random)
    results.push(
      agreement(
        talkMeans(pool.slice(0, first)),
        talkMeans(pool.slice(first, (first ?? 0) + (second ?? 0))),
      ),
    )
  }
  results.sort((a, b) => a - b)
  return results[Math.floor(results.length / 2)] ?? 0
}

/** Shuffles `items` in place (Fisher–Yates). */
function shuffle(items: unknown[], random: () => number): void {
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1))
    ;[items[index], items[other]] = [items[other], items[index]]
  }
}

/**
 * A share as a p value for the report, for example "0.004" or "< 0.001". NaN:
 * the test has no answer.
 */
function formatP(share: number): string {
  if (Number.isNaN(share))
    return 'not defined (a group is empty, or gives each talk the same score)'
  return share < 0.001 ? '< 0.001' : `= ${share.toFixed(3)}`
}

/**
 * A seeded generator, so that a run gives the same output each time: the
 * linear congruential generator x -> (1103515245 x + 12345) mod 2^31, with a
 * period of 2^31. Math.imul keeps the product exact: a plain product passes
 * 2^53 and loses its low bits, which shortens the period to some thousands.
 */
export function seededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (Math.imul(state, 1103515245) + 12345) & 0x7fffffff
    return state / 2147483648
  }
}

function main(): number {
  let csvPath: string
  let rounds: number
  try {
    const { values, positionals } = parseArgs({
      options: { rounds: { type: 'string', default: '20000' } },
      allowPositionals: true,
    })
    const [path] = positionals
    rounds = Number(values.rounds)
    if (
      path === undefined ||
      positionals.length !== 1 ||
      !Number.isInteger(rounds) ||
      rounds < 1
    )
      throw new Error('bad arguments')
    csvPath = path
  } catch {
    console.error(USAGE)
    return 2
  }

  const people = respondents(csvParse(readFileSync(csvPath, 'utf8')))
  const groups = APPROACH_ANSWERS.map((_answer, index) =>
    people.filter((person) => person.group === index),
  )
  const means = groups.map(talkMeans)
  const name = (index: number): string =>
    `${GROUP_NAMES[index] ?? ''} (${String(groups[index]?.length ?? 0)})`

  console.log(
    `Respondents: ${String(people.length)}. Groups: ${groups.map((_group, index) => name(index)).join(', ')}.`,
  )
  console.log(
    `\nMean score of each talk (0 Unlikely or no answer … 3 Definitely), and its rank in the group:`,
  )
  console.log(
    [
      'Talk'.padEnd(24),
      ...GROUP_NAMES.map((groupName) => groupName.padEnd(COLUMN_WIDTH)),
    ].join(''),
  )
  const ranks = means.map((groupMeans) =>
    groupMeans.map(
      (value) => 1 + groupMeans.filter((other) => other > value).length,
    ),
  )
  TALKS.forEach((talk, talkIndex) => {
    const cells = means.map((groupMeans, groupIndex) =>
      `${(groupMeans[talkIndex] ?? 0).toFixed(2)} #${String(ranks[groupIndex]?.[talkIndex] ?? 0)}`.padEnd(
        COLUMN_WIDTH,
      ),
    )
    console.log([talk.shortName.padEnd(24), ...cells].join(''))
  })

  console.log(
    `\nShared top ${String(TOP)} (ties at the cut counted in), and permutation tests (${String(rounds)} rounds):`,
  )
  const topSet = (groupMeans: readonly number[]): Set<number> => {
    const cut = [...groupMeans].sort((a, b) => b - a)[TOP - 1] ?? 0
    return new Set(
      groupMeans.flatMap((value, index) => (value >= cut ? [index] : [])),
    )
  }
  const random = seededRandom(12345)
  // Each pair of groups, by index, first with second, then first with third,
  // and so on.
  const pairs = groups.flatMap((_group, first) =>
    groups
      .slice(first + 1)
      .map((_other, offset) => [first, first + 1 + offset] as const),
  )
  for (const [first, second] of pairs) {
    const left = means[first] ?? []
    const right = means[second] ?? []
    const leftTop = topSet(left)
    const shared = [...topSet(right)].filter((index) =>
      leftTop.has(index),
    ).length
    const pattern = permutationShare(
      groups[first] ?? [],
      groups[second] ?? [],
      patternDifference,
      rounds,
      random,
    )
    const level = permutationShare(
      groups[first] ?? [],
      groups[second] ?? [],
      levelDifference,
      rounds,
      random,
    )
    console.log(
      `${name(first)} vs ${name(second)}: shared top ${String(shared)}; which talks: p ${formatP(pattern)}; ` +
        `overall level gap ${levelDifference(left, right).toFixed(2)}: p ${formatP(level)}`,
    )
  }

  const largest = groups.reduce<Respondent[]>(
    (best, group) => (group.length > best.length ? group : best),
    [],
  )
  console.log(
    `\nAgreement of each pair (1: same order of interest, 0: unrelated), how often unrelated tastes reach it ` +
      `(${String(rounds)} shuffles), and what identical tastes give with groups of the same sizes ` +
      `(random splits of the largest group):`,
  )
  for (const [first, second] of pairs) {
    const left = means[first] ?? []
    const right = means[second] ?? []
    const unrelated = unrelatedShare(left, right, rounds, random)
    const identical = identicalAgreement(
      largest,
      [groups[first]?.length ?? 0, groups[second]?.length ?? 0],
      Math.ceil(rounds / 5),
      random,
    )
    console.log(
      `${name(first)} vs ${name(second)}: agreement ${agreement(left, right).toFixed(2)}; ` +
        `unrelated tastes: p ${formatP(unrelated)}; identical tastes give about ${identical.toFixed(2)}`,
    )
  }

  const ends = [0, groups.length - 1] as const
  const gaps = TALKS.map((talk, index) => ({
    talk: talk.shortName,
    gap: (means[ends[0]]?.[index] ?? 0) - (means[ends[1]]?.[index] ?? 0),
  })).sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap))
  console.log(`\nLargest gaps, ${name(ends[0])} minus ${name(ends[1])}:`)
  for (const { talk, gap } of gaps.slice(0, 5))
    console.log(`  ${talk}: ${gap > 0 ? '+' : ''}${gap.toFixed(2)}`)
  return 0
}

if (import.meta.main) process.exitCode = main()
