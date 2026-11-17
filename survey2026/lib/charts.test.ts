import assert from 'node:assert/strict'
import { test } from 'node:test'
import { layoutPie, rankLinks, stackLabels, type RankColumn } from './charts.ts'

const GEOMETRY = { width: 800, height: 400, radius: 100, labelWidth: 250, labelHeight: 50, headingCenter: 10 }

test('layoutPie puts each label on the side of its wedge, with its heading level with the wedge', () => {
  // Middles: 90° (3 o'clock, y 200) and 270° (9 o'clock, y 200).
  const slices = layoutPie([1, 1], GEOMETRY)
  assert.deepEqual(
    slices.map((slice) => slice.side),
    ['right', 'left'],
  )
  // Rounded, because cos(270°) is not exactly 0 in floating point.
  assert.deepEqual(
    slices.map((slice) => Math.round(slice.labelTop)),
    [190, 190],
  )
  assert.deepEqual(
    slices.map((slice) => ({ x: slice.leaderEnd.x, y: Math.round(slice.leaderEnd.y) })),
    [
      { x: 800 - 250 - 6, y: 200 },
      { x: 250 + 6, y: 200 },
    ],
  )
})

test('stackLabels moves labels apart as little as it can, and keeps them in bounds', () => {
  // Two labels that want the same place: the lower one moves down.
  assert.deepEqual(stackLabels([100, 100], 50, 350), [100, 150])
  // The order of the result is the order of the input.
  assert.deepEqual(stackLabels([300, 10], 50, 350), [300, 10])
  // A label below maxTop moves up, and pushes the one above it.
  assert.deepEqual(stackLabels([320, 360], 50, 350), [300, 350])
  // A label above 0 moves down.
  assert.deepEqual(stackLabels([-20], 50, 350), [0])
})

test('layoutPie starts the first wedge at 12 o\'clock and goes clockwise', () => {
  const [first] = layoutPie([1, 3], GEOMETRY)
  // Centre (400, 200), radius 100: from 12 o'clock (400, 100) to 3 o'clock (500, 200).
  assert.equal(first?.path, 'M 400.00 200.00 L 400.00 100.00 A 100 100 0 0 1 500.00 200.00 Z')
})

test('layoutPie draws a single value as a full circle, and a 0 as no wedge', () => {
  const slices = layoutPie([0, 4], GEOMETRY)
  assert.equal(slices[0]?.path, '')
  assert.match(slices[1]?.path ?? '', /^M 400.00 100.00 A .* A .* Z$/)
})

test('layoutPie rejects a sum of 0 and a negative value', () => {
  assert.throws(() => layoutPie([0, 0], GEOMETRY), /positive sum/)
  assert.throws(() => layoutPie([3, -1], GEOMETRY), /positive sum/)
})

test('rankLinks links the same item in neighbouring columns only', () => {
  const [a, b, c] = [{}, {}, {}]
  const column = (items: readonly object[]): RankColumn => ({
    heading: '',
    count: 0,
    color: '',
    entries: items.map((item) => ({ item, label: '', value: 0 })),
  })
  // a is in columns 0 and 2 only: no link, because the columns are not neighbours.
  const links = rankLinks([column([a, b]), column([c, b]), column([b, a, c])])
  assert.deepEqual(links, [
    { columnIndex: 0, fromRow: 1, toRow: 1 },
    { columnIndex: 1, fromRow: 0, toRow: 2 },
    { columnIndex: 1, fromRow: 1, toRow: 0 },
  ])
})
