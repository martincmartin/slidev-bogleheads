<script setup lang="ts">
// A horizontal ruler: a line across the parent's width, with a tick and a
// label centred on it at each value. 0 is at the left, `max` at the right.
// See docs/charts.md.
import { scalePercent, type Tick } from '../lib/charts.ts'

defineProps<{ ticks: readonly Tick[]; max: number }>()
</script>

<template>
  <div class="chart-ruler">
    <div v-for="tick in ticks" :key="tick.value" class="chart-tick" :style="{ left: scalePercent(tick.value, max) }">
      <div class="chart-tick-label">{{ tick.label }}</div>
    </div>
  </div>
</template>

<style scoped>
.chart-ruler {
  position: relative;
  /* The tick labels hang below the line, on one line. */
  height: calc(var(--chart-small-size) * 1.25 + 8px);
  border-top: 1px solid var(--palette-neutral);
}
.chart-tick {
  position: absolute;
  top: 0;
  height: 6px;
  border-left: 1px solid var(--palette-neutral);
}
.chart-tick-label {
  position: absolute;
  top: 8px;
  left: 0;
  width: max-content;
  transform: translateX(-50%);
  font-size: var(--chart-small-size);
  line-height: 1.25;
  color: var(--palette-muted);
}
</style>
