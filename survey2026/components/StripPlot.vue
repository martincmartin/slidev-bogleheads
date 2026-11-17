<script setup lang="ts">
// One row for each group, with a dot for each item on one scale, in a swarm
// so that dots do not hide each other. Most dots are grey context; the
// highlighted items have their colour in every row, and a legend above names
// them. A ruler below marks the scale. See docs/charts.md.
import { computed } from 'vue'
import { CONTENT_WIDTH, swarmLevels, type StripHighlight, type StripRow, type Tick } from '../lib/charts.ts'
import { peopleText } from '../lib/labels.ts'
import ChartRuler from './ChartRuler.vue'

const props = defineProps<{
  highlights: readonly StripHighlight[]
  rows: readonly StripRow[]
  /** The value at the right end of the scale. 0 is at the left end. */
  max: number
  ticks: readonly Tick[]
}>()

// In CSS px of the Slidev canvas: the content width of a default layout,
// less room on the right for the right half of the last tick label.
const LABEL_WIDTH = 210
const COLUMN_GAP = 24
const PLOT_WIDTH = CONTENT_WIDTH - LABEL_WIDTH - COLUMN_GAP - 32
// The distance between the centres of two dots in a swarm.
const DIAMETER = 10

const x = (value: number): number => (props.max > 0 ? (value / props.max) * PLOT_WIDTH : 0)

const laidOut = computed(() =>
  props.rows.map((row) => {
    const levels = swarmLevels(
      row.points.map((point) => x(point.value)),
      DIAMETER,
    )
    const dots = row.points.map((point, index) => ({ point, level: levels[index] ?? 0 }))
    // Highlights last, so that they are on top.
    return { row, dots: [...dots.filter((dot) => !dot.point.highlight), ...dots.filter((dot) => dot.point.highlight)] }
  }),
)
// One height for every row: room for the widest swarm.
const rowHeight = computed(() => {
  const reach = Math.max(1, ...laidOut.value.flatMap(({ dots }) => dots.map((dot) => Math.abs(dot.level))))
  return (2 * reach + 1) * DIAMETER + 4
})
</script>

<template>
  <div
    class="strip-plot"
    :style="{
      gridTemplateColumns: `${String(LABEL_WIDTH)}px ${String(PLOT_WIDTH)}px`,
      columnGap: `${String(COLUMN_GAP)}px`,
    }"
  >
    <div class="strip-legend">
      <div v-for="highlight in highlights" :key="highlight.label" class="strip-legend-item">
        <span class="strip-dot strip-swatch" :style="{ background: highlight.color }" />
        <span>{{ highlight.label }}</span>
      </div>
      <div class="strip-legend-item strip-legend-context">
        <span class="strip-dot strip-swatch strip-context" />
        <span>Other talks</span>
      </div>
    </div>
    <div class="strip-grid" :style="{ gridRow: `2 / span ${rows.length}` }">
      <div
        v-for="tick in ticks"
        :key="tick.value"
        class="strip-grid-line"
        :style="{ left: `${String(x(tick.value))}px` }"
      />
    </div>
    <!-- Each row has an explicit grid row: the grid lines share its cells. -->
    <template v-for="({ row, dots }, rowIndex) in laidOut" :key="row.label">
      <div class="strip-label" :style="{ gridColumn: 1, gridRow: rowIndex + 2, borderColor: row.color }">
        <div class="strip-label-heading">{{ row.label }}</div>
        <div class="strip-label-count">{{ peopleText(row.count) }}</div>
      </div>
      <div class="strip-row" :style="{ gridColumn: 2, gridRow: rowIndex + 2, height: `${String(rowHeight)}px` }">
        <div
          v-for="(dot, dotIndex) in dots"
          :key="dotIndex"
          class="strip-dot"
          :class="dot.point.highlight ? 'strip-highlight' : 'strip-context'"
          :style="{
            left: `${String(x(dot.point.value))}px`,
            top: `calc(50% - ${String(dot.level * DIAMETER)}px)`,
            background: dot.point.highlight?.color,
          }"
        />
      </div>
    </template>
    <ChartRuler :ticks="ticks" :max="max" :style="{ gridColumn: 2, gridRow: rows.length + 2 }" />
  </div>
</template>

<style scoped>
.strip-plot {
  display: grid;
  row-gap: 0.6rem;
  align-items: center;
}
.strip-legend {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  column-gap: 1.25rem;
  font-size: var(--chart-small-size);
  color: var(--chart-ink);
}
.strip-legend-item {
  display: flex;
  align-items: center;
  gap: 0.35em;
}
.strip-legend-context {
  color: var(--chart-ink-muted);
}
.strip-grid {
  grid-column: 2;
  position: relative;
  align-self: stretch;
}
.strip-grid-line {
  position: absolute;
  top: 0;
  bottom: 0;
  border-left: 1px solid var(--chart-box);
}
.strip-label {
  padding-left: 0.6rem;
  border-left: 4px solid;
  line-height: 1.2;
}
.strip-label-heading {
  font-size: var(--chart-description-size);
  font-weight: 700;
  color: var(--chart-ink);
}
.strip-label-count {
  font-size: var(--chart-small-size);
  color: var(--chart-ink-muted);
}
.strip-row {
  position: relative;
}
.strip-dot {
  position: absolute;
  border-radius: 50%;
}
.strip-context {
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  background: var(--chart-rule);
}
.strip-highlight {
  width: 11px;
  height: 11px;
  margin: -5.5px 0 0 -5.5px;
  box-shadow: 0 0 0 1.5px var(--chart-surface);
}
.strip-swatch {
  position: static;
  margin: 0;
  width: 10px;
  height: 10px;
}
</style>
