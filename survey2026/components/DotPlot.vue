<script setup lang="ts">
// Rows of dots on one scale: for each row, one dot for each series, all on
// one line. A ruler above marks the scale, and the slot "ruler-label" fills
// the cell to its left. Under the last row, each series has a direct label
// (its name and size), joined to its dot by a leader: no legend
// (../docs/theme.md, "Visual style"). Each series (its dots, its label and its
// leader) appears on a click of its own, in the reveal order. For a series in
// `joined`, the next click joins its dots with a line in its colour. See
// docs/charts.md.
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import {
  joinDots,
  layoutDotLabels,
  revealClicks,
  scaleFraction,
  scalePercent,
  type DotLabelPlace,
  type DotRow,
  type DotSeries,
  type SeriesClicks,
  type Tick,
} from '../lib/charts.ts'
import { peopleText } from '../lib/labels.ts'
import ChartLabel from './ChartLabel.vue'
import ChartRuler from './ChartRuler.vue'

const props = defineProps<{
  series: readonly DotSeries[]
  rows: readonly DotRow[]
  /** The value at the right end of the scale. 0 is at the left end. */
  max: number
  ticks: readonly Tick[]
  /** The 1-based positions of the series in the order they appear. */
  revealOrder: readonly number[]
  /**
   * The series whose dots a line joins, on the click after the dots. The rows
   * must have an order.
   */
  joined: readonly DotSeries[]
}>()

// The fixed sizes, in CSS px. A label's own size is measured in the page.
const GEOMETRY = {
  rowGap: 18,
  dotRowHeight: 16,
  // The least space between two labels on one line, and between a label and a
  // leader that passes it.
  labelGap: 28,
  // The space between two lines of labels.
  lineGap: 8,
  lines: 2,
  // How far a label may reach past the left end of the scale (under the row
  // labels) and past its right end.
  overhangLeft: 150,
  overhangRight: 32,
}
// Vertical positions are from the centre of the last row's dots, which is
// this far above the top of the label band (the next grid row).
const DOTS_TO_BAND = GEOMETRY.rowGap + GEOMETRY.dotRowHeight / 2
// From the dots' centre to the top of the first line of labels: room for a
// leader.
const LEADER_START = DOTS_TO_BAND + 10
// A leader starts this far under a dot's centre: just under the dot.
const LEADER_GAP = 8

const clicks = computed(() =>
  revealClicks(props.revealOrder, props.series, props.joined),
)
const clicksOf = (item: DotSeries): SeriesClicks => {
  const itemClicks = clicks.value.get(item)
  if (itemClicks === undefined)
    throw new Error(
      'DotPlot: each point and each joined series must be one of `series`',
    )
  return itemClicks
}

const joins = computed(() =>
  props.joined.map((item) => ({
    series: item,
    points: joinDots(item, props.rows, props.max)
      .map((point) => `${String(point.x)},${String(point.y)}`)
      .join(' '),
  })),
)

const labeledRow = computed(() => {
  const row = props.rows.at(-1)
  if (row === undefined) throw new Error('DotPlot needs a row')
  return row
})

// The widths and height that the page gives the labels, and the scale's width:
// measured after mount.
const band = useTemplateRef<HTMLElement>('band')
const measured = ref<{
  scaleWidth: number
  widths: number[]
  labelHeight: number
}>()
const labelsIn = (element: HTMLElement): HTMLElement[] => [
  ...element.querySelectorAll<HTMLElement>('.dot-label'),
]
function measure(): void {
  const element = band.value
  if (element === null) return
  const labels = labelsIn(element)
  // offsetWidth is the size on the canvas, before Slidev scales it to the
  // window.
  const next = {
    scaleWidth: element.offsetWidth,
    widths: labels.map((label) => label.offsetWidth),
    labelHeight: Math.max(...labels.map((label) => label.offsetHeight)),
  }
  // Slidev mounts a slide before it shows it: a hidden slide measures 0. Keep
  // the last real sizes.
  if (next.scaleWidth === 0 || next.widths.some((width) => width === 0)) return
  const last = measured.value
  if (
    last?.scaleWidth === next.scaleWidth &&
    last.labelHeight === next.labelHeight &&
    last.widths.every((width, index) => width === next.widths[index])
  )
    return
  measured.value = next
}
// Measure again when the slide is shown, and when the fonts load and change the
// labels' widths.
let observer: ResizeObserver | undefined
let frame: number | undefined
// On the next frame: a measure moves the labels, and a resize in the observer's
// own frame is an error.
const measureSoon = (): void => {
  if (frame !== undefined) return
  frame = requestAnimationFrame(() => {
    frame = undefined
    measure()
  })
}
onMounted(() => {
  const element = band.value
  if (element === null) return
  observer = new ResizeObserver(measureSoon)
  observer.observe(element)
  for (const label of labelsIn(element)) observer.observe(label)
  measure()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  if (frame !== undefined) cancelAnimationFrame(frame)
})

const layout = computed(() => {
  const size = measured.value
  if (size === undefined) return undefined
  const dots = labeledRow.value.points.map((point, index) => ({
    x: scaleFraction(point.value, props.max) * size.scaleWidth,
    width: size.widths[index] ?? 0,
  }))
  const places = layoutDotLabels(dots, {
    min: -GEOMETRY.overhangLeft,
    max: size.scaleWidth + GEOMETRY.overhangRight,
    gap: GEOMETRY.labelGap,
    labelHeight: size.labelHeight,
    linePitch: size.labelHeight + GEOMETRY.lineGap,
    leaderStart: LEADER_START,
    lines: GEOMETRY.lines,
  })
  const linePitch = size.labelHeight + GEOMETRY.lineGap
  const linesUsed = Math.max(...places.map((place) => place.line)) + 1
  return {
    dots,
    places,
    linePitch,
    height:
      LEADER_START - DOTS_TO_BAND + linesUsed * linePitch - GEOMETRY.lineGap,
  }
})

const placeOf = (index: number): DotLabelPlace | undefined =>
  layout.value?.places[index]
const labelStyle = (index: number): Record<string, string> => {
  const place = placeOf(index)
  const current = layout.value
  if (place === undefined || current === undefined)
    return { visibility: 'hidden' }
  const top = LEADER_START - DOTS_TO_BAND + place.line * current.linePitch
  return { left: `${String(place.left)}px`, top: `${String(top)}px` }
}
const leaderOf = (
  index: number,
): { x1: number; y1: number; x2: number; y2: number } | undefined => {
  const current = layout.value
  const place = placeOf(index)
  const dot = current?.dots[index]
  if (current === undefined || place === undefined || dot === undefined)
    return undefined
  return {
    x1: dot.x,
    y1: LEADER_GAP,
    x2: place.left + dot.width / 2,
    y2: LEADER_START + place.line * current.linePitch - 2,
  }
}
</script>

<template>
  <div class="dot-plot" :style="{ rowGap: `${String(GEOMETRY.rowGap)}px` }">
    <!-- The tick labels stand above the ruler's line, at its top: so does this
         label. -->
    <div
      v-if="$slots['ruler-label']"
      class="chart-ruler-label"
      :style="{ gridColumn: 1, gridRow: 1, paddingTop: 0 }"
    >
      <slot name="ruler-label" />
    </div>
    <ChartRuler
      class="dot-ruler"
      labels="above"
      :ticks="ticks"
      :max="max"
      :style="{ gridColumn: 2, gridRow: 1 }"
    />
    <div class="dot-grid" :style="{ gridRow: `2 / span ${rows.length}` }">
      <div
        v-for="tick in ticks"
        :key="tick.value"
        class="dot-grid-line"
        :style="{ left: scalePercent(tick.value, max) }"
      />
      <!-- Half a gap past the first and the last row, so that all rows are
           equally high in it: see joinDots. -->
      <svg
        class="dot-joins"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        :style="{
          top: `${String(-GEOMETRY.rowGap / 2)}px`,
          height: `calc(100% + ${String(GEOMETRY.rowGap)}px)`,
        }"
      >
        <polyline
          v-for="join in joins"
          :key="join.series.label"
          v-click="clicksOf(join.series).line"
          :points="join.points"
          :stroke="join.series.color"
        />
      </svg>
    </div>
    <!-- Each row has an explicit grid row: the grid lines share its cells. -->
    <template v-for="(row, rowIndex) in rows" :key="row.label">
      <ChartLabel
        :text="row.label"
        :style="{ gridColumn: 1, gridRow: rowIndex + 2 }"
      />
      <div
        class="dot-row"
        :style="{
          gridColumn: 2,
          gridRow: rowIndex + 2,
          height: `${String(GEOMETRY.dotRowHeight)}px`,
        }"
      >
        <div
          v-for="point in row.points"
          :key="point.series.label"
          v-click="clicksOf(point.series).dots"
          class="dot"
          :style="{
            left: scalePercent(point.value, max),
            background: point.series.color,
          }"
        />
      </div>
    </template>
    <div
      ref="band"
      class="dot-labels"
      :style="{
        gridColumn: 2,
        gridRow: rows.length + 2,
        height: `${String(layout?.height ?? 0)}px`,
      }"
    >
      <svg class="dot-leaders" :style="{ top: `${String(-DOTS_TO_BAND)}px` }">
        <template
          v-for="(point, index) in labeledRow.points"
          :key="point.series.label"
        >
          <line
            v-if="leaderOf(index)"
            v-click="clicksOf(point.series).dots"
            v-bind="leaderOf(index)"
          />
        </template>
      </svg>
      <div
        v-for="(point, index) in labeledRow.points"
        :key="point.series.label"
        v-click="clicksOf(point.series).dots"
        class="dot-label"
        :style="labelStyle(index)"
      >
        <div>{{ point.series.label }}</div>
        <div class="dot-label-count">{{ peopleText(point.series.count) }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dot-plot {
  display: grid;
  grid-template-columns: 11rem minmax(0, 1fr);
  column-gap: 1.5rem;
  align-items: center;
  /* Room for the right half of the last tick label. */
  padding-right: 2rem;
}
.dot-ruler {
  align-self: start;
}
.dot-grid {
  grid-column: 2;
  position: relative;
  align-self: stretch;
}
.dot-grid-line {
  position: absolute;
  top: 0;
  bottom: 0;
  border-left: 1px solid var(--palette-panel);
}
.dot-joins {
  position: absolute;
  left: 0;
  width: 100%;
  overflow: visible;
  fill: none;
  stroke-width: 5;
  stroke-linejoin: round;
}
.dot-joins polyline {
  /* The svg stretches its square view box to the plot: keep the line's width.
     */
  vector-effect: non-scaling-stroke;
}
.dot-row {
  position: relative;
}
.dot {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  margin: -6px 0 0 -6px;
  border-radius: 50%;
  box-shadow: 0 0 0 1.5px var(--palette-background);
}
.dot-labels {
  position: relative;
  align-self: start;
}
.dot-leaders {
  position: absolute;
  left: 0;
  width: 100%;
  height: 200px;
  overflow: visible;
  stroke: var(--palette-neutral);
  stroke-width: 1;
}
.dot-label {
  position: absolute;
  width: max-content;
  font-size: var(--chart-small-size);
  line-height: 1.25;
  color: var(--palette-ink);
}
.dot-label-count {
  color: var(--palette-muted);
}
</style>
