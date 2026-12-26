// The inputs of the chart components, and the layout computations that they
// use. See docs/charts.md.

/** In CSS px of the Slidev canvas: the content width of a default layout. */
export const CONTENT_WIDTH = 868

/** One wedge of a PieChart. */
export interface PieItem {
  readonly label: string
  readonly value: number
  /** A CSS colour, for example var(--palette-sequential-1). */
  readonly color: string
}

/** One bar of a BarChart. */
export interface BarItem {
  readonly label: string
  readonly value: number
  /**
   * Drawn in the accent: an item that the slide's headline names
   * (../docs/theme.md, "Visual style").
   */
  readonly featured?: boolean
}

/** A mark on the scale of a chart's ruler (ChartRuler), with its label. */
export interface Tick {
  readonly value: number
  readonly label: string
}

/**
 * Where `value` is on a scale from 0 to `max`, from 0 to 1. A `max` of 0 gives
 * 0.
 */
export function scaleFraction(value: number, max: number): number {
  return max > 0 ? value / max : 0
}

/**
 * Where `value` is on a scale from 0 to `max`, as a CSS percentage, for example
 * "50%".
 */
export function scalePercent(value: number, max: number): string {
  return `${String(scaleFraction(value, max) * 100)}%`
}

/** A value as a whole percentage of `total`, for example "23%". */
export function formatShare(value: number, total: number): string {
  return `${String(Math.round((100 * value) / total))}%`
}

/** One series of a DotPlot, for example a group of respondents. */
export interface DotSeries {
  readonly label: string
  /** The number of respondents in the series. */
  readonly count: number
  /** A CSS colour. */
  readonly color: string
}

/** One dot of a DotPlot. */
export interface DotPoint {
  readonly series: DotSeries
  readonly value: number
}

/** One row of a DotPlot: a label, and one dot for each series. */
export interface DotRow {
  readonly label: string
  readonly points: readonly DotPoint[]
}

/**
 * One panel of a LineGrid: a line through one value for each step of the x
 * axis.
 */
export interface LinePanel {
  readonly label: string
  /** From the first step to the last. */
  readonly values: readonly number[]
}

export interface Point {
  readonly x: number
  readonly y: number
}

/**
 * The line that joins the dots of one series of a DotPlot: a point in each row,
 * as percentages of the scale's width and of the height of all rows. The rows
 * are equally high, and each dot is in the middle of its row.
 */
export function joinDots(
  series: DotSeries,
  rows: readonly DotRow[],
  max: number,
): Point[] {
  return rows.map((row, index) => {
    const dot = row.points.find((point) => point.series === series)
    if (dot === undefined)
      throw new Error(
        `joinDots: no dot of ${series.label} in the row ${row.label}`,
      )
    return {
      x: 100 * scaleFraction(dot.value, max),
      y: (100 * (index + 0.5)) / rows.length,
    }
  })
}

/** The size of a LineGrid panel's plot, in CSS px. */
export interface LineGeometry {
  readonly width: number
  readonly height: number
  /**
   * The space between each side of the plot and the first or the last point.
   */
  readonly inset: number
}

/**
 * The points of a line: evenly spaced across the plot, with 0 at its bottom
 * edge and `max` at its top edge.
 */
export function layoutLine(
  values: readonly number[],
  max: number,
  geometry: LineGeometry,
): Point[] {
  if (values.length < 2)
    throw new Error(
      `layoutLine needs two or more values: ${JSON.stringify(values)}`,
    )
  const step = (geometry.width - 2 * geometry.inset) / (values.length - 1)
  return values.map((value, index) => ({
    x: geometry.inset + index * step,
    y: geometry.height * (1 - scaleFraction(value, max)),
  }))
}

export interface PieGeometry {
  readonly width: number
  readonly height: number
  readonly radius: number
  /** The width of each column of labels, left and right of the pie. */
  readonly labelWidth: number
  /**
   * The height that each label can use. Labels in one column are at least this
   * far apart.
   */
  readonly labelHeight: number
  /**
   * The distance from the top of a label to the middle of its heading, where
   * the leader line ends.
   */
  readonly headingCenter: number
  /**
   * The size of a value text (formatShare) is its number of characters ×
   * charWidth, by height.
   */
  readonly valueText: { readonly charWidth: number; readonly height: number }
}

export interface PieSlice {
  /** The SVG path of the wedge. Empty for a value of 0. */
  readonly path: string
  readonly side: 'left' | 'right'
  /** The top of the label. */
  readonly labelTop: number
  /**
   * The leader line, from the edge of the value to the heading of the label.
   */
  readonly leaderStart: Point
  readonly leaderEnd: Point
  /**
   * The value text (formatShare), and its centre: always just outside the
   * rim. In the venue, no text colour holds the large-text floor on most of
   * the levels (tasks/2026-11-20-theme/PLAN.md).
   */
  readonly value: { readonly text: string; readonly center: Point }
}

const LEADER_OFFSET = 6

/**
 * Lays out a pie with its first wedge at 12 o'clock and the wedges in
 * clockwise order. A wedge whose middle is on the right half gets its label in
 * the right column, else in the left column. Each label's heading is level
 * with the middle of its wedge's edge, unless that puts it closer than
 * `labelHeight` to the label above it, or below the bottom: then it moves
 * down, or up. Returns one slice for each value, in the order of the values.
 */
export function layoutPie(
  values: readonly number[],
  geometry: PieGeometry,
): PieSlice[] {
  const total = values.reduce((sum, value) => sum + value, 0)
  if (total <= 0 || values.some((value) => value < 0)) {
    throw new Error(
      `layoutPie needs values of 0 or more, with a positive sum: ${JSON.stringify(values)}`,
    )
  }
  const center = { x: geometry.width / 2, y: geometry.height / 2 }
  const at = (angle: number, radius: number): Point => ({
    x: center.x + radius * Math.sin(angle),
    y: center.y - radius * Math.cos(angle),
  })

  let start = 0
  const wedges = values.map((value) => {
    const end = start + (2 * Math.PI * value) / total
    const wedge = { start, end, middle: (start + end) / 2 }
    start = end
    return wedge
  })

  const sideOf = (middle: number): 'left' | 'right' =>
    middle <= Math.PI ? 'right' : 'left'
  const labelTops = new Map<(typeof wedges)[number], number>()
  for (const side of ['left', 'right'] as const) {
    const column = wedges.filter((wedge) => sideOf(wedge.middle) === side)
    const tops = stackLabels(
      column.map(
        (wedge) => at(wedge.middle, geometry.radius).y - geometry.headingCenter,
      ),
      column.map(() => geometry.labelHeight),
      0,
      geometry.height,
    )
    column.forEach((wedge, index) => labelTops.set(wedge, tops[index] ?? 0))
  }

  return wedges.map((wedge, index) => {
    const text = formatShare(values[index] ?? 0, total)
    const valueBox = {
      width: text.length * geometry.valueText.charWidth,
      height: geometry.valueText.height,
    }
    // The half diagonal of the value box: the box fits in a circle of this
    // radius.
    const valueReach = Math.hypot(valueBox.width, valueBox.height) / 2
    const side = sideOf(wedge.middle)
    const labelTop = labelTops.get(wedge) ?? 0
    const leaderX =
      side === 'right'
        ? geometry.width - geometry.labelWidth - LEADER_OFFSET
        : geometry.labelWidth + LEADER_OFFSET
    const leaderEnd = { x: leaderX, y: labelTop + geometry.headingCenter }
    const valueCenter = at(
      wedge.middle,
      geometry.radius + LEADER_OFFSET + valueReach,
    )
    // The value must not run into its label column: the geometry must leave
    // room beside the pie.
    const intrusion =
      side === 'right'
        ? valueCenter.x +
          valueBox.width / 2 -
          (geometry.width - geometry.labelWidth - LEADER_OFFSET)
        : geometry.labelWidth +
          LEADER_OFFSET -
          (valueCenter.x - valueBox.width / 2)
    if (intrusion > 0) {
      throw new Error(
        `layoutPie: the value ${text} runs ${intrusion.toFixed(1)} px into the ${side} label column; make the radius or labelWidth smaller`,
      )
    }
    return {
      path: wedgePath(wedge.start, wedge.end, geometry.radius, at),
      side,
      labelTop,
      // From the edge of the value, towards the label.
      leaderStart: boxExit(valueCenter, leaderEnd, valueBox),
      leaderEnd,
      value: { text, center: valueCenter },
    }
  })
}

/**
 * The point LEADER_OFFSET past the edge of a box at `from`, on the line to
 * `to`.
 */
function boxExit(from: Point, to: Point, box: Box): Point {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  if (length === 0) return from
  const toEdge = Math.min(
    dx === 0 ? Infinity : box.width / 2 / Math.abs(dx),
    dy === 0 ? Infinity : box.height / 2 / Math.abs(dy),
  )
  const scale = toEdge + LEADER_OFFSET / length
  return { x: from.x + dx * scale, y: from.y + dy * scale }
}

interface Box {
  readonly width: number
  readonly height: number
}

/**
 * Moves labels on one axis apart (the tops of a pie's column, the left edges
 * of a dot plot's line of labels), so that no label overlaps the next, and
 * all are between `min` and `max`. `wanted` is where each label starts, and
 * `sizes` its extent on the axis. Labels that collide move as one group,
 * centred on where they want to be: the least total squared movement.
 * Returns the starts in the order of `wanted`. If the labels are longer
 * than the space, they still overlap: the caller checks.
 */
export function stackLabels(
  wanted: readonly number[],
  sizes: readonly number[],
  min: number,
  max: number,
): number[] {
  if (sizes.length !== wanted.length)
    throw new Error('stackLabels needs one size for each label')
  const order = wanted
    .map((start, index) => ({ start, size: sizes[index] ?? 0, index }))
    .sort((a, b) => a.start - b.start)
  // A group of labels that touch: its members in order, and where its first
  // label starts.
  interface Group {
    readonly members: {
      readonly start: number
      readonly size: number
      readonly index: number
      readonly offset: number
    }[]
    start: number
    size: number
  }
  const place = (group: Group): void => {
    const mean =
      group.members.reduce(
        (sum, member) => sum + member.start - member.offset,
        0,
      ) / group.members.length
    group.start = Math.max(min, Math.min(mean, max - group.size))
  }
  const groups: Group[] = []
  for (const entry of order) {
    let group: Group = {
      members: [{ ...entry, offset: 0 }],
      start: entry.start,
      size: entry.size,
    }
    place(group)
    // While the group before this one reaches into it, merge the two.
    for (
      let before = groups.at(-1);
      before !== undefined && before.start + before.size > group.start;
      before = groups.at(-1)
    ) {
      groups.pop()
      const merged: Group = {
        members: [
          ...before.members,
          ...group.members.map((member) => ({
            ...member,
            offset: member.offset + before.size,
          })),
        ],
        start: before.start,
        size: before.size + group.size,
      }
      place(merged)
      group = merged
    }
    groups.push(group)
  }
  const result = new Array<number>(wanted.length)
  for (const group of groups) {
    for (const member of group.members)
      result[member.index] = group.start + member.offset
  }
  return result
}

/**
 * The space for the direct labels under a dot plot's last row, in CSS px. x is
 * from the left end of the scale.
 */
export interface DotLabelGeometry {
  /**
   * The x range that a label may use: past the scale's left end, it is under
   * the row labels, which end above it.
   */
  readonly min: number
  readonly max: number
  /**
   * The least space between two labels on one line, and between a label and a
   * leader that passes it.
   */
  readonly gap: number
  /**
   * The height of a label, and the distance from the top of one line of labels
   * to the next.
   */
  readonly labelHeight: number
  readonly linePitch: number
  /**
   * The distance from the dots' centre down to the top of the first line of
   * labels: where each leader starts.
   */
  readonly leaderStart: number
  /** The most lines of labels. */
  readonly lines: number
}

/** A dot to label: its x, and the width of its label. */
export interface DotToLabel {
  readonly x: number
  readonly width: number
}

/**
 * Where a dot's label goes: its line (0 is the first, under the dots) and its
 * left edge.
 */
export interface DotLabelPlace {
  readonly line: number
  readonly left: number
}

interface Segment {
  readonly from: Point
  readonly to: Point
}

/** Whether two segments cross (touching ends do not count). */
function segmentsCross(one: Segment, other: Segment): boolean {
  const side = (a: Point, b: Point, c: Point): number =>
    (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
  const d1 = side(other.from, other.to, one.from)
  const d2 = side(other.from, other.to, one.to)
  const d3 = side(one.from, one.to, other.from)
  const d4 = side(one.from, one.to, other.to)
  return d1 * d2 < 0 && d3 * d4 < 0
}

/**
 * Whether a segment passes through a box, given as its left, right, top and
 * bottom.
 */
function segmentHitsBox(
  segment: Segment,
  left: number,
  right: number,
  top: number,
  bottom: number,
): boolean {
  const { from, to } = segment
  const low = Math.max(top, Math.min(from.y, to.y))
  const high = Math.min(bottom, Math.max(from.y, to.y))
  if (low > high) return false
  const xAt = (y: number): number =>
    to.y === from.y
      ? from.x
      : from.x + ((to.x - from.x) * (y - from.y)) / (to.y - from.y)
  const [x1, x2] = [xAt(low), xAt(high)]
  return Math.max(x1, x2) > left && Math.min(x1, x2) < right
}

/**
 * Places the direct labels of a dot plot's last row: each label on one of
 * `geometry.lines` lines under the dots, joined to its dot by a straight
 * leader. Tries each assignment of labels to lines, spreads each line with
 * stackLabels, and keeps the layouts where no labels overlap, and no leader
 * crosses another leader or another label. Of those, it returns the one
 * where the labels move least, a line down counting as `linePitch` across.
 * Throws if no layout fits. Returns the places in the order of `dots`.
 */
export function layoutDotLabels(
  dots: readonly DotToLabel[],
  geometry: DotLabelGeometry,
): DotLabelPlace[] {
  const { gap, labelHeight, linePitch, leaderStart } = geometry
  let best: { places: DotLabelPlace[]; cost: number } | undefined
  for (
    let assignment = 0;
    assignment < geometry.lines ** dots.length;
    assignment++
  ) {
    const lineOf = dots.map(
      (_, index) =>
        Math.floor(assignment / geometry.lines ** index) % geometry.lines,
    )
    const lefts = new Array<number>(dots.length)
    for (let line = 0; line < geometry.lines; line++) {
      const members = dots.flatMap((dot, index) =>
        lineOf[index] === line ? [{ dot, index }] : [],
      )
      const starts = stackLabels(
        members.map(({ dot }) => dot.x - dot.width / 2 - gap / 2),
        members.map(({ dot }) => dot.width + gap),
        geometry.min - gap / 2,
        geometry.max + gap / 2,
      )
      members.forEach(
        ({ index }, memberIndex) =>
          (lefts[index] = (starts[memberIndex] ?? 0) + gap / 2),
      )
    }
    const boxes = dots.map((dot, index) => {
      const left = lefts[index] ?? 0
      const top = leaderStart + (lineOf[index] ?? 0) * linePitch
      return { left, right: left + dot.width, top, bottom: top + labelHeight }
    })
    const leaders = dots.map((dot, index): Segment => {
      const box = boxes[index]
      return {
        from: { x: dot.x, y: 0 },
        to: { x: box ? (box.left + box.right) / 2 : dot.x, y: box?.top ?? 0 },
      }
    })
    const fits = boxes.every((box, index) =>
      boxes.every(
        (other, otherIndex) =>
          otherIndex === index ||
          ((box.right + gap <= other.left + 1e-6 ||
            other.right + gap <= box.left + 1e-6 ||
            box.top !== other.top) &&
            !segmentHitsBox(
              leaders[index] ?? { from: { x: 0, y: 0 }, to: { x: 0, y: 0 } },
              other.left - gap / 2,
              other.right + gap / 2,
              other.top,
              other.bottom,
            ) &&
            !segmentsCross(
              leaders[index] ?? { from: { x: 0, y: 0 }, to: { x: 0, y: 0 } },
              leaders[otherIndex] ?? {
                from: { x: 0, y: 0 },
                to: { x: 0, y: 0 },
              },
            )),
      ),
    )
    if (
      !fits ||
      boxes.some(
        (box) =>
          box.left < geometry.min - 1e-6 || box.right > geometry.max + 1e-6,
      )
    )
      continue
    const cost = dots.reduce(
      (sum, dot, index) =>
        sum +
        Math.abs((lefts[index] ?? 0) + dot.width / 2 - dot.x) +
        (lineOf[index] ?? 0) * linePitch,
      0,
    )
    if (best === undefined || cost < best.cost - 1e-9) {
      best = {
        places: dots.map((_, index) => ({
          line: lineOf[index] ?? 0,
          left: lefts[index] ?? 0,
        })),
        cost,
      }
    }
  }
  if (best === undefined) {
    throw new Error(
      `layoutDotLabels: ${String(dots.length)} labels do not fit on ${String(geometry.lines)} lines; allow more lines, or shorter labels`,
    )
  }
  return best.places
}

/**
 * Whether a wedge of `sweep` radians is the whole circle (one value only),
 * within rounding.
 */
function isFullCircle(sweep: number): boolean {
  return sweep >= 2 * Math.PI - 1e-9
}

function wedgePath(
  start: number,
  end: number,
  radius: number,
  at: (angle: number, radius: number) => Point,
): string {
  const sweep = end - start
  if (sweep <= 0) return ''
  const center = at(0, 0)
  const from = at(start, radius)
  if (isFullCircle(sweep)) {
    const opposite = at(start + Math.PI, radius)
    return `M ${pointText(from)} A ${String(radius)} ${String(radius)} 0 1 1 ${pointText(opposite)} A ${String(radius)} ${String(radius)} 0 1 1 ${pointText(from)} Z`
  }
  const to = at(end, radius)
  const large = sweep > Math.PI ? 1 : 0
  return `M ${pointText(center)} L ${pointText(from)} A ${String(radius)} ${String(radius)} 0 ${String(large)} 1 ${pointText(to)} Z`
}

function pointText(point: Point): string {
  return `${point.x.toFixed(2)} ${point.y.toFixed(2)}`
}

/** The clicks of one series of a DotPlot. */
export interface SeriesClicks {
  /** The click that shows its dots and its label. */
  readonly dots: number
  /**
   * The click that joins its dots with a line, or undefined for a series that
   * is not joined.
   */
  readonly line: number | undefined
}

/**
 * The clicks of each series of a DotPlot. `order` holds the 1-based positions
 * of the series in the order they appear: [3, 2, 4, 1] shows the third series
 * first. Each series takes one click, and a series in `joined` takes the next
 * one too, for its line. Throws if `order` does not hold each position once.
 */
export function revealClicks(
  order: readonly number[],
  series: readonly DotSeries[],
  joined: readonly DotSeries[],
): Map<DotSeries, SeriesClicks> {
  const shown = order.flatMap((position) => series[position - 1] ?? [])
  if (order.length !== series.length || new Set(shown).size !== series.length) {
    throw new Error(
      `The reveal order must hold each of 1 to ${String(series.length)} once: ${JSON.stringify(order)}`,
    )
  }
  const clicks = new Map<DotSeries, SeriesClicks>()
  let click = 0
  for (const item of shown) {
    const dots = ++click
    clicks.set(item, {
      dots,
      line: joined.includes(item) ? ++click : undefined,
    })
  }
  return clicks
}
