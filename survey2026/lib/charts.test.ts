import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  formatShare,
  joinDots,
  layoutLine,
  layoutDotLabels,
  layoutPie,
  revealClicks,
  scaleFraction,
  stackLabels,
} from './charts.ts'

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
    slices.map((slice) => ({
      x: slice.leaderEnd.x,
      y: Math.round(slice.leaderEnd.y),
    })),
    [
      { x: 800 - 250 - 6, y: 200 },
      { x: 250 + 6, y: 200 },
    ],
  )
})

test('layoutLine spaces the points evenly inside the inset, with 0 at the bottom and the maximum at the top', () => {
  const geometry = { width: 110, height: 60, inset: 10 }
  assert.deepEqual(layoutLine([0, 1.5, 3], 3, geometry), [
    { x: 10, y: 60 },
    { x: 55, y: 30 },
    { x: 100, y: 0 },
  ])
  assert.throws(() => layoutLine([1], 3, geometry), /two or more values/)
})

test('stackLabels moves colliding labels apart as a group, centred on where they want to be, and keeps them in bounds', () => {
  // Two labels that want the same place: they move apart equally.
  const sizes = (count: number): number[] => new Array<number>(count).fill(50)
  assert.deepEqual(stackLabels([100, 100], sizes(2), 0, 400), [75, 125])
  // The order of the result is the order of the input.
  assert.deepEqual(stackLabels([300, 10], sizes(2), 0, 400), [300, 10])
  // A label past the end moves back, and pushes the one before it.
  assert.deepEqual(stackLabels([320, 360], sizes(2), 0, 400), [300, 350])
  // A label before the start moves forward.
  assert.deepEqual(stackLabels([-20], sizes(1), 0, 400), [0])
  // Labels of different sizes: each starts at the end of the one before it.
  assert.deepEqual(
    stackLabels([0, 10, 20], [100, 30, 50], 0, 400),
    [0, 100, 130],
  )
})

const DOT_LABELS = {
  min: -100,
  max: 600,
  gap: 10,
  labelHeight: 30,
  linePitch: 36,
  leaderStart: 20,
  lines: 2,
}

test('layoutDotLabels puts labels that fit under their dots on the first line', () => {
  const places = layoutDotLabels(
    [
      { x: 100, width: 80 },
      { x: 300, width: 80 },
    ],
    DOT_LABELS,
  )
  assert.deepEqual(places, [
    { line: 0, left: 60 },
    { line: 0, left: 260 },
  ])
})

test('layoutDotLabels moves crowded labels apart or down, with no leader through a label', () => {
  const dots = [
    { x: 100, width: 120 },
    { x: 140, width: 120 },
    { x: 180, width: 120 },
  ]
  const places = layoutDotLabels(dots, DOT_LABELS)
  // No two labels on one line overlap.
  for (const [index, place] of places.entries()) {
    for (const [otherIndex, other] of places.entries()) {
      if (otherIndex <= index || other.line !== place.line) continue
      const [one, two] = [dots[index], dots[otherIndex]]
      assert.ok(one && two)
      assert.ok(
        place.left + one.width + 10 <= other.left ||
          other.left + two.width + 10 <= place.left,
      )
    }
  }
  assert.ok(places.some((place) => place.line === 1))
})

test('layoutDotLabels throws when the labels cannot fit', () => {
  const dots = [0, 1, 2, 3].map(() => ({ x: 250, width: 500 }))
  assert.throws(() => layoutDotLabels(dots, DOT_LABELS), /do not fit/)
})

test("layoutPie starts the first wedge at 12 o'clock and goes clockwise", () => {
  const [first] = layoutPie([1, 3], GEOMETRY)
  // Centre (400, 200), radius 100: from 12 o'clock (400, 100) to 3 o'clock
  // (500, 200).
  assert.equal(
    first?.path,
    'M 400.00 200.00 L 400.00 100.00 A 100 100 0 0 1 500.00 200.00 Z',
  )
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

test('layoutPie puts each value just outside the rim, and the leader from its edge', () => {
  // Centre (400, 200), radius 100. A half pie: "50%" (a box of 30 × 20) at 3
  // o'clock, outside the rim.
  const [half] = layoutPie([1, 1], GEOMETRY)
  assert.ok(half)
  const halfReach = Math.hypot(30, 20) / 2
  assert.equal(half.value.text, '50%')
  assert.ok(Math.abs(half.value.center.x - (400 + 100 + 6 + halfReach)) < 1e-9)
  assert.ok(Math.abs(half.value.center.y - 200) < 1e-9)
  // A wedge of 3.6° ("4%", a box of 20 × 20): also outside the rim.
  const [thin] = layoutPie([1, 24], GEOMETRY)
  assert.ok(thin)
  const reach = Math.hypot(20, 20) / 2
  assert.equal(
    Math.round(
      Math.hypot(thin.value.center.x - 400, thin.value.center.y - 200),
    ),
    Math.round(100 + 6 + reach),
  )
  // The leader starts outside the value box, on the line from the value to the
  // label.
  const { leaderStart, leaderEnd, value } = thin
  const along = {
    x: leaderStart.x - value.center.x,
    y: leaderStart.y - value.center.y,
  }
  const toLabel = {
    x: leaderEnd.x - value.center.x,
    y: leaderEnd.y - value.center.y,
  }
  assert.ok(
    Math.abs(along.x * toLabel.y - along.y * toLabel.x) < 1e-6,
    'on the line',
  )
  assert.ok(along.x * toLabel.x + along.y * toLabel.y > 0, 'towards the label')
  assert.ok(Math.abs(along.x) > 10 || Math.abs(along.y) > 10, 'outside the box')
})

test('layoutPie rejects a geometry where a value runs into its label column', () => {
  // A value at 3 o'clock needs radius + 6 + its half diagonal + half its width,
  // then 6, before the column.
  assert.throws(
    () => layoutPie([1, 1], { ...GEOMETRY, labelWidth: 280 }),
    /runs .* into the right label column/,
  )
})

test('formatShare rounds to a whole percentage', () => {
  assert.equal(formatShare(4, 51), '8%')
  assert.equal(formatShare(11, 51), '22%')
})

test('scaleFraction gives the place of a value on a scale from 0 to max, and 0 for a max of 0', () => {
  assert.equal(scaleFraction(1.5, 3), 0.5)
  assert.equal(scaleFraction(2, 0), 0)
})

test('revealClicks shows the series in the order, each joined series with its line on the next click', () => {
  const series = ['one', 'two', 'three'].map((label) => ({
    label,
    count: 1,
    color: 'red',
  }))
  const [one, two, three] = series
  assert.ok(one && two && three)
  const clicks = revealClicks([3, 1, 2], series, [three, two])
  assert.deepEqual(clicks.get(three), { dots: 1, line: 2 })
  assert.deepEqual(clicks.get(one), { dots: 3, line: undefined })
  assert.deepEqual(clicks.get(two), { dots: 4, line: 5 })
  for (const order of [[], [1, 1, 2], [1, 2], [1, 2, 4]]) {
    assert.throws(() => revealClicks(order, series, []), /each of 1 to 3 once/)
  }
})

test('joinDots gives the middle of each row, at the value of the series, in percent', () => {
  const [one, other] = ['one', 'other'].map((label) => ({
    label,
    count: 1,
    color: 'red',
  }))
  assert.ok(one && other)
  const rows = [0, 3].map((value) => ({
    label: String(value),
    points: [{ series: one, value }],
  }))
  assert.deepEqual(joinDots(one, rows, 3), [
    { x: 0, y: 25 },
    { x: 100, y: 75 },
  ])
  assert.throws(() => joinDots(other, rows, 3), /no dot of other/)
})
