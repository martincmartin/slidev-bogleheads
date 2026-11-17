<script setup lang="ts">
// Rows of dots on one scale: for each row, one dot for each series, all on
// one line. A legend above names the series; a ruler below marks the scale.
// Each series (its dots and its legend entry) appears on a click of its own,
// in the reveal order. See docs/charts.md.
import { computed } from 'vue'
import { clicksFromOrder, scaleFraction, type DotRow, type DotSeries, type Tick } from '../lib/charts.ts'
import { peopleText } from '../lib/labels.ts'
import ChartLabel from './ChartLabel.vue'
import ChartRuler from './ChartRuler.vue'

const props = defineProps<{
  series: readonly DotSeries[]
  rows: readonly DotRow[]
  /** The value at the right end of the scale. 0 is at the left end. */
  max: number
  ticks: readonly Tick[]
  /** The 1-based positions of the series in the order they appear, one click each. */
  revealOrder: readonly number[]
}>()

const clicks = computed(() => {
  const bySeries = clicksFromOrder(props.revealOrder, props.series.length)
  return new Map(props.series.map((item, index) => [item, bySeries[index]]))
})
const clickOf = (item: DotSeries): number => {
  const click = clicks.value.get(item)
  if (click === undefined) throw new Error('DotPlot: each point must name one of `series`')
  return click
}

// In CSS px: the height of a row of dots.
const ROW_HEIGHT = 16

const left = (value: number): string => `${String(scaleFraction(value, props.max) * 100)}%`
</script>

<template>
  <div class="dot-plot">
    <div class="dot-legend">
      <div v-for="item in series" :key="item.label" v-click="clickOf(item)" class="dot-legend-item">
        <span class="dot-swatch" :style="{ background: item.color }" />
        <span class="dot-legend-label">{{ item.label }}</span>
        <span class="dot-legend-count">{{ peopleText(item.count) }}</span>
      </div>
    </div>
    <div class="dot-grid" :style="{ gridRow: `2 / span ${rows.length}` }">
      <div v-for="tick in ticks" :key="tick.value" class="dot-grid-line" :style="{ left: left(tick.value) }" />
    </div>
    <!-- Each row has an explicit grid row: the grid lines share its cells. -->
    <template v-for="(row, rowIndex) in rows" :key="row.label">
      <ChartLabel :text="row.label" :style="{ gridColumn: 1, gridRow: rowIndex + 2 }" />
      <div class="dot-row" :style="{ gridColumn: 2, gridRow: rowIndex + 2, height: `${String(ROW_HEIGHT)}px` }">
        <div
          v-for="point in row.points"
          :key="point.series.label"
          v-click="clickOf(point.series)"
          class="dot"
          :style="{ left: left(point.value), background: point.series.color }"
        />
      </div>
    </template>
    <ChartRuler :ticks="ticks" :max="max" :style="{ gridColumn: 2, gridRow: rows.length + 2 }" />
  </div>
</template>

<style scoped>
.dot-plot {
  display: grid;
  /* The right padding is room for the right half of the last tick label. */
  grid-template-columns: 11rem minmax(0, 1fr);
  column-gap: 1.5rem;
  row-gap: 1.1rem;
  align-items: center;
  padding-right: 2rem;
}
.dot-legend {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  column-gap: 1.25rem;
  row-gap: 0.25rem;
  font-size: var(--chart-small-size);
  color: var(--chart-ink);
}
.dot-legend-item {
  display: flex;
  align-items: center;
  gap: 0.35em;
}
.dot-swatch {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.dot-legend-count {
  color: var(--chart-ink-muted);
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
  border-left: 1px solid var(--chart-box);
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
  box-shadow: 0 0 0 1.5px var(--chart-surface);
}
</style>
