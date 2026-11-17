// The inputs of the chart components, and the layout computations that they
// use. See docs/charts.md.

/** In CSS px of the Slidev canvas: the content width of a default layout. */
export const CONTENT_WIDTH = 868

/** One wedge of a PieChart. */
export interface PieItem {
  readonly label: string
  readonly value: number
  /** A CSS colour, for example var(--chart-approach-1). */
  readonly color: string
  /** The CSS colour of text on `color`: the value, when it is inside the wedge. */
  readonly textColor: string
}

/** One bar of a BarChart. */
export interface BarItem {
  readonly label: string
  readonly value: number
}

/** A mark on the scale of a chart's ruler (ChartRuler), with its label. */
export interface Tick {
  readonly value: number
  readonly label: string
}

/** Where `value` is on a scale from 0 to `max`, from 0 to 1. A `max` of 0 gives 0. */
export function scaleFraction(value: number, max: number): number {
  return max > 0 ? value / max : 0
}

/** Where `value` is on a scale from 0 to `max`, as a CSS percentage, for example "50%". */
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

export interface Point {
  readonly x: number
  readonly y: number
}

export interface PieGeometry {
  readonly width: number
  readonly height: number
  readonly radius: number
  /** The width of each column of labels, left and right of the pie. */
  readonly labelWidth: number
  /** The height that each label can use. Labels in one column are at least this far apart. */
  readonly labelHeight: number
  /** The distance from the top of a label to the middle of its heading, where the leader line ends. */
  readonly headingCenter: number
  /** The size of a value text (formatShare) is its number of characters × charWidth, by height. */
  readonly valueText: { readonly charWidth: number; readonly height: number }
}

export interface PieSlice {
  /** The SVG path of the wedge. Empty for a value of 0. */
  readonly path: string
  readonly side: 'left' | 'right'
  /** The top of the label. */
  readonly labelTop: number
  /** The leader line, from the wedge (or from the value, if it is outside) to the heading of the label. */
  readonly leaderStart: Point
  readonly leaderEnd: Point
  /** The value text (formatShare), and its centre: inside the wedge if its box fits there, else just outside the rim. */
  readonly value: { readonly text: string; readonly center: Point; readonly inside: boolean }
}

const LEADER_OFFSET = 6
/** The smallest distance from a value box to the edge of its wedge. */
const VALUE_MARGIN = 3

/**
 * Lays out a pie with its first wedge at 12 o'clock and the wedges in
 * clockwise order. A wedge whose middle is on the right half gets its label in
 * the right column, else in the left column. Each label's heading is level
 * with the middle of its wedge's edge, unless that puts it closer than
 * `labelHeight` to the label above it, or below the bottom: then it moves
 * down, or up. Returns one slice for each value, in the order of the values.
 */
export function layoutPie(values: readonly number[], geometry: PieGeometry): PieSlice[] {
  const total = values.reduce((sum, value) => sum + value, 0)
  if (total <= 0 || values.some((value) => value < 0)) {
    throw new Error(`layoutPie needs values of 0 or more, with a positive sum: ${JSON.stringify(values)}`)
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

  const sideOf = (middle: number): 'left' | 'right' => (middle <= Math.PI ? 'right' : 'left')
  const labelTops = new Map<(typeof wedges)[number], number>()
  for (const side of ['left', 'right'] as const) {
    const column = wedges.filter((wedge) => sideOf(wedge.middle) === side)
    const tops = stackLabels(
      column.map((wedge) => at(wedge.middle, geometry.radius).y - geometry.headingCenter),
      geometry.labelHeight,
      geometry.height - geometry.labelHeight,
    )
    column.forEach((wedge, index) => labelTops.set(wedge, tops[index] ?? 0))
  }

  return wedges.map((wedge, index) => {
    const text = formatShare(values[index] ?? 0, total)
    const valueBox = {
      width: text.length * geometry.valueText.charWidth,
      height: geometry.valueText.height,
    }
    // The half diagonal of the value box: the box fits in a circle of this radius.
    const valueReach = Math.hypot(valueBox.width, valueBox.height) / 2
    const side = sideOf(wedge.middle)
    const labelTop = labelTops.get(wedge) ?? 0
    const leaderX =
      side === 'right' ? geometry.width - geometry.labelWidth - LEADER_OFFSET : geometry.labelWidth + LEADER_OFFSET
    const leaderEnd = { x: leaderX, y: labelTop + geometry.headingCenter }
    const inner = innerValueCenter(wedge, valueBox, geometry.radius, center, at)
    const outer = at(wedge.middle, geometry.radius + LEADER_OFFSET + valueReach)
    return {
      path: wedgePath(wedge.start, wedge.end, geometry.radius, at),
      side,
      labelTop,
      // From the rim, or from the edge of a value outside the rim, towards the label.
      leaderStart:
        inner === undefined ? boxExit(outer, leaderEnd, valueBox) : at(wedge.middle, geometry.radius + LEADER_OFFSET),
      leaderEnd,
      value: inner === undefined ? { text, center: outer, inside: false } : { text, center: inner, inside: true },
    }
  })
}

/** The point LEADER_OFFSET past the edge of a box at `from`, on the line to `to`. */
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
 * The centre of the value box on the middle line of the wedge, as near to
 * 60% of the radius as it can be with the whole box in the wedge, at least
 * VALUE_MARGIN from each edge. Undefined if the box does not fit.
 */
function innerValueCenter(
  wedge: { readonly start: number; readonly end: number; readonly middle: number },
  box: Box,
  radius: number,
  center: Point,
  at: (angle: number, radius: number) => Point,
): Point | undefined {
  const sweep = wedge.end - wedge.start
  if (isFullCircle(sweep)) return center
  const { width, height } = box
  const fits = (boxCenter: Point): boolean =>
    [-1, 1].every((xSign) =>
      [-1, 1].every((ySign) => {
        const dx = boxCenter.x + (xSign * width) / 2 - center.x
        const dy = boxCenter.y + (ySign * height) / 2 - center.y
        const distance = Math.hypot(dx, dy)
        // The clockwise angle from 12 o'clock, from the wedge's start.
        const angle = (((Math.atan2(dx, -dy) - wedge.start) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
        const toEdge = Math.min(angle, sweep - angle)
        return (
          distance <= radius - VALUE_MARGIN &&
          angle <= sweep &&
          (toEdge >= Math.PI / 2 || distance * Math.sin(toEdge) >= VALUE_MARGIN)
        )
      }),
    )
  for (let step = 0; step <= 30; step++) {
    const candidate = at(wedge.middle, radius * (0.6 + step / 100))
    if (fits(candidate)) return candidate
  }
  return undefined
}

/**
 * Moves the labels of one column apart, so that each is at least `spacing`
 * below the one above it, and all are between 0 and `maxTop`. Each label
 * moves as little as it can. Returns the tops in the order of `wanted`.
 */
export function stackLabels(wanted: readonly number[], spacing: number, maxTop: number): number[] {
  const order = wanted.map((top, index) => ({ top, index })).sort((a, b) => a.top - b.top)
  const tops = order.map((entry) => entry.top)
  // Down: each label is at least `spacing` below the one above it, and not above 0.
  tops.forEach((top, index) => {
    tops[index] = Math.max(top, index === 0 ? 0 : (tops[index - 1] ?? 0) + spacing)
  })
  // Up: each label is at least `spacing` above the one below it, and not below maxTop.
  for (let index = tops.length - 1; index >= 0; index--) {
    const limit = index === tops.length - 1 ? maxTop : (tops[index + 1] ?? maxTop) - spacing
    tops[index] = Math.min(tops[index] ?? 0, limit)
  }
  const result = new Array<number>(wanted.length)
  order.forEach((entry, sortedIndex) => {
    result[entry.index] = tops[sortedIndex] ?? 0
  })
  return result
}

/** Whether a wedge of `sweep` radians is the whole circle (one value only), within rounding. */
function isFullCircle(sweep: number): boolean {
  return sweep >= 2 * Math.PI - 1e-9
}

function wedgePath(start: number, end: number, radius: number, at: (angle: number, radius: number) => Point): string {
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

/**
 * The click at which each of `count` series appears, from the order in which
 * they appear: their 1-based positions, for example [3, 2, 4, 1] shows the
 * third series at click 1. Throws if the order is not each of 1 to `count`
 * once.
 */
export function clicksFromOrder(order: readonly number[], count: number): number[] {
  const sorted = [...order].sort((a, b) => a - b)
  if (sorted.length !== count || sorted.some((position, index) => position !== index + 1)) {
    throw new Error(`The reveal order must hold each of 1 to ${String(count)} once: ${JSON.stringify(order)}`)
  }
  return Array.from({ length: count }, (_unused, index) => order.indexOf(index + 1) + 1)
}
