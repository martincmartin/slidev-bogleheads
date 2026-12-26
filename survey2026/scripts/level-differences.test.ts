import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TALKS } from '../lib/survey-form.ts'
import {
  agreement,
  permutationShare,
  seededRandom,
  unrelatedShare,
  type Respondent,
} from './level-differences.ts'

test('seededRandom is the exact generator x -> (1103515245 x + 12345) mod 2^31', () => {
  const random = seededRandom(12345)
  let state = 12345n
  for (let step = 0; step < 10_000; step++) {
    state = (1103515245n * state + 12345n) % 2147483648n
    assert.equal(random(), Number(state) / 2147483648)
  }
})

test('seededRandom does not repeat in a million draws', () => {
  const random = seededRandom(12345)
  const seen = new Set<number>()
  for (let step = 0; step < 1_000_000; step++) seen.add(random())
  assert.equal(seen.size, 1_000_000)
})

test('agreement is the correlation: 1 for the same order, -1 for the reverse order', () => {
  assert.equal(agreement([1, 2, 3], [2, 4, 6]), 1)
  assert.equal(agreement([1, 2, 3], [3, 2, 1]), -1)
  assert.ok(Math.abs(agreement([1, 2, 1, 2], [1, 1, 2, 2])) < 1e-12)
})

const respondent = (group: number, score: number): Respondent => ({
  group,
  scores: TALKS.map(() => score),
})
const meanGap = (left: readonly number[], right: readonly number[]): number =>
  Math.abs((left[0] ?? 0) - (right[0] ?? 0))

test('permutationShare is small when two groups differ, and near 1 when they are the same', () => {
  const low = Array.from({ length: 8 }, () => respondent(0, 0))
  const high = Array.from({ length: 8 }, () => respondent(1, 3))
  // Only 2 of the C(16, 8) = 12870 splits are as extreme as the real one.
  assert.ok(permutationShare(low, high, meanGap, 2000, seededRandom(1)) < 0.01)
  const mixed = Array.from({ length: 16 }, (_item, index) =>
    respondent(index % 2, index % 4 === 0 ? 3 : 0),
  )
  assert.ok(
    permutationShare(
      mixed.slice(0, 8),
      mixed.slice(8),
      meanGap,
      2000,
      seededRandom(1),
    ) > 0.5,
  )
})

test('a test with no answer gives NaN, not a small p value', () => {
  const group = Array.from({ length: 4 }, () => respondent(0, 1))
  assert.ok(
    Number.isNaN(permutationShare(group, [], meanGap, 100, seededRandom(1))),
  )
  // The same mean for each talk: no correlation.
  assert.ok(
    Number.isNaN(unrelatedShare([1, 1, 1], [1, 2, 3], 100, seededRandom(1))),
  )
})
