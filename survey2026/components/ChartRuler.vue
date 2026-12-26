<script setup lang="ts">
// A horizontal ruler: a line across the parent's width, with a tick and a
// label centred on it at each value. 0 is at the left, `max` at the right.
// The labels hang below the line (a ruler under its chart), or stand above it
// (a ruler on top): the line is always between the labels and the data.
// See docs/charts.md.
import { scalePercent, type Tick } from '../lib/charts.ts'

withDefaults(
  defineProps<{
    ticks: readonly Tick[]
    max: number
    labels?: 'below' | 'above'
  }>(),
  { labels: 'below' },
)
</script>

<template>
  <div class="chart-ruler" :class="`chart-ruler-labels-${labels}`">
    <div
      v-for="tick in ticks"
      :key="tick.value"
      class="chart-tick"
      :style="{ left: scalePercent(tick.value, max) }"
    >
      <div class="chart-tick-label">{{ tick.label }}</div>
    </div>
  </div>
</template>

<style scoped>
.chart-ruler {
  position: relative;
  /* The tick labels, on one line, and 8 px between them and the line. */
  height: calc(var(--chart-small-size) * 1.25 + 8px);
}
.chart-ruler-labels-below {
  border-top: 1px solid var(--palette-neutral);
}
.chart-ruler-labels-above {
  border-bottom: 1px solid var(--palette-neutral);
}
.chart-tick {
  position: absolute;
  height: 6px;
  border-left: 1px solid var(--palette-neutral);
}
.chart-ruler-labels-below .chart-tick {
  top: 0;
}
.chart-ruler-labels-above .chart-tick {
  bottom: 0;
}
.chart-tick-label {
  position: absolute;
  left: 0;
  width: max-content;
  transform: translateX(-50%);
  font-size: var(--chart-small-size);
  line-height: 1.25;
  color: var(--palette-muted);
}
.chart-ruler-labels-below .chart-tick-label {
  top: 8px;
}
.chart-ruler-labels-above .chart-tick-label {
  bottom: 8px;
}
</style>
