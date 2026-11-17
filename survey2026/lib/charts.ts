// The inputs of the chart components, and the layout computations that they
// use. See docs/charts.md.

/** One wedge of a PieChart. */
export interface PieItem {
  readonly label: string
  readonly value: number
  /** A CSS colour, for example var(--chart-approach-1). */
  readonly color: string
}

/** One bar of a BarChart. */
export interface BarItem {
  readonly label: string
  readonly value: number
  /** A CSS colour. If it is not given, the bar is var(--chart-bar). */
  readonly color?: string
}

/** One entry of a RankColumns column. Entries with the same `item` are linked. */
export interface RankEntry {
  readonly item: object
  readonly label: string
  readonly value: number
}

/** One column of a RankColumns chart, best entry first. */
export interface RankColumn {
  readonly heading: string
  /** The number of respondents in this column. */
  readonly count: number
  readonly color: string
  readonly entries: readonly RankEntry[]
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
}

export interface PieSlice {
  /** The SVG path of the wedge. Empty for a value of 0. */
  readonly path: string
  readonly side: 'left' | 'right'
  /** The top of the label. */
  readonly labelTop: number
  /** The leader line, from the wedge to the heading of the label. */
  readonly leaderStart: Point
  readonly leaderEnd: Point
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

  return wedges.map((wedge) => {
    const side = sideOf(wedge.middle)
    const labelTop = labelTops.get(wedge) ?? 0
    const leaderX =
      side === 'right' ? geometry.width - geometry.labelWidth - LEADER_OFFSET : geometry.labelWidth + LEADER_OFFSET
    return {
      path: wedgePath(wedge.start, wedge.end, geometry.radius, at),
      side,
      labelTop,
      leaderStart: at(wedge.middle, geometry.radius + LEADER_OFFSET),
      leaderEnd: { x: leaderX, y: labelTop + geometry.headingCenter },
    }
  })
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

function wedgePath(start: number, end: number, radius: number, at: (angle: number, radius: number) => Point): string {
  const sweep = end - start
  if (sweep <= 0) return ''
  const center = at(0, 0)
  const from = at(start, radius)
  if (sweep >= 2 * Math.PI - 1e-9) {
    const opposite = at(start + Math.PI, radius)
    return `M ${p(from)} A ${String(radius)} ${String(radius)} 0 1 1 ${p(opposite)} A ${String(radius)} ${String(radius)} 0 1 1 ${p(from)} Z`
  }
  const to = at(end, radius)
  const large = sweep > Math.PI ? 1 : 0
  return `M ${p(center)} L ${p(from)} A ${String(radius)} ${String(radius)} 0 ${String(large)} 1 ${p(to)} Z`
}

function p(point: Point): string {
  return `${point.x.toFixed(2)} ${point.y.toFixed(2)}`
}

/** A link between the same item in two neighbouring columns. */
export interface RankLink {
  /** The left column. The right column is the next one. */
  readonly columnIndex: number
  readonly fromRow: number
  readonly toRow: number
}

/** The links between entries with the same item in neighbouring columns. */
export function rankLinks(columns: readonly RankColumn[]): RankLink[] {
  const links: RankLink[] = []
  columns.forEach((column, columnIndex) => {
    const next = columns[columnIndex + 1]
    if (next === undefined) return
    column.entries.forEach((entry, fromRow) => {
      const toRow = next.entries.findIndex((nextEntry) => nextEntry.item === entry.item)
      if (toRow >= 0) links.push({ columnIndex, fromRow, toRow })
    })
  })
  return links
}
