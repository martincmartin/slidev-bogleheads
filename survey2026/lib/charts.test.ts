import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clicksFromOrder, formatShare, layoutPie, stackLabels, swarmLevels } from './charts.ts'

const GEOMETRY = {
  width: 800,
  height: 400,
  radius: 100,
  labelWidth: 250,
  labelHeight: 50,
  headingCenter: 10,
  valueText: { charWidth: 10, height: 20 },
}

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

test("layoutPie starts the first wedge at 12 o'clock and goes clockwise", () => {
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

test('layoutPie puts a value inside its wedge if the value box fits, else outside', () => {
  // Centre (400, 200), radius 100. A half pie: the value is at 60% of the radius, at 3 o'clock.
  const [half] = layoutPie([1, 1], GEOMETRY)
  assert.deepEqual(half?.value, { center: { x: 460, y: 200 }, inside: true })
  // A wedge of 3.6° ("4%", a box of 20 × 20): too thin for the box, so the value is outside the rim.
  const [thin] = layoutPie([1, 24], GEOMETRY)
  assert.ok(thin)
  const reach = Math.hypot(20, 20) / 2
  assert.equal(thin.value.inside, false)
  assert.equal(
    Math.round(Math.hypot(thin.value.center.x - 400, thin.value.center.y - 200)),
    Math.round(100 + 6 + reach),
  )
  // The leader starts outside the value box, on the line from the value to the label.
  const { leaderStart, leaderEnd, value } = thin
  const along = { x: leaderStart.x - value.center.x, y: leaderStart.y - value.center.y }
  const toLabel = { x: leaderEnd.x - value.center.x, y: leaderEnd.y - value.center.y }
  assert.ok(Math.abs(along.x * toLabel.y - along.y * toLabel.x) < 1e-6, 'on the line')
  assert.ok(along.x * toLabel.x + along.y * toLabel.y > 0, 'towards the label')
  assert.ok(Math.abs(along.x) > 10 || Math.abs(along.y) > 10, 'outside the box')
  // A wedge of 36° ("10%"): the box fits inside, further out than 60% of the radius.
  const [narrow] = layoutPie([1, 9], GEOMETRY)
  assert.equal(narrow?.value.inside, true)
  // A single value: in the centre.
  assert.deepEqual(layoutPie([4], GEOMETRY)[0]?.value, { center: { x: 400, y: 200 }, inside: true })
})

test('formatShare rounds to a whole percentage', () => {
  assert.equal(formatShare(4, 51), '8%')
  assert.equal(formatShare(11, 51), '22%')
})

test('swarmLevels keeps dots apart, nearest the line first', () => {
  // Far apart: all on the line.
  assert.deepEqual(swarmLevels([0, 20, 40], 10), [0, 0, 0])
  // Three at one x: on the line, then above, then below.
  assert.deepEqual(swarmLevels([5, 5, 5], 10), [0, 1, -1])
  // A dot 6 from another: the line clashes (6 < 10), level 1 does not (hypot(6, 10) > 10).
  assert.deepEqual(swarmLevels([0, 6], 10), [0, 1])
  // The result is in the order of the input.
  assert.deepEqual(swarmLevels([6, 0], 10), [1, 0])
})

test('clicksFromOrder gives each series the click of its place in the order', () => {
  // Series 3 first, then 2, 4 and 1.
  assert.deepEqual(clicksFromOrder([3, 2, 4, 1], 4), [4, 2, 1, 3])
  assert.deepEqual(clicksFromOrder([], 3), [false, false, false])
  assert.throws(() => clicksFromOrder([1, 1, 2], 3), /each of 1 to 3 once/)
  assert.throws(() => clicksFromOrder([1, 2], 3), /each of 1 to 3 once/)
})
