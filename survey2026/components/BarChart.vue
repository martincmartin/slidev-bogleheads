<script setup lang="ts">
// Horizontal bars, one row for each item: an HTML label that wraps, then the
// bar and its value. See docs/charts.md.
import { computed } from 'vue'
import type { BarItem } from '../lib/charts.ts'
import ChartLabel from './ChartLabel.vue'

const props = withDefaults(
  defineProps<{
    items: readonly BarItem[]
    /** The value at the full width of a bar. The default is the largest value. */
    max?: number
    /** The number of decimals of each value. */
    digits?: number
  }>(),
  { max: undefined, digits: 0 },
)

const scaleMax = computed(() => props.max ?? Math.max(...props.items.map((item) => item.value)))
</script>

<template>
  <div class="bar-chart">
    <template v-for="(item, index) in items" :key="index">
      <ChartLabel :text="item.label" />
      <div class="bar-track">
        <div
          class="bar"
          :style="{
            width: `calc((100% - 3.5em) * ${scaleMax > 0 ? item.value / scaleMax : 0})`,
            background: item.color ?? 'var(--chart-bar)',
          }"
        />
        <span class="bar-value">{{ item.value.toFixed(digits) }}</span>
      </div>
    </template>
  </div>
</template>

<style scoped>
.bar-chart {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  column-gap: 1.5rem;
  row-gap: 0.9rem;
  align-items: center;
}
.bar-track {
  display: flex;
  align-items: center;
  gap: 0.5em;
}
.bar {
  flex: none;
  height: 1.6rem;
  border-radius: 0 4px 4px 0;
}
.bar-value {
  font-size: var(--chart-heading-size);
  font-variant-numeric: tabular-nums;
  color: var(--chart-ink);
}
</style>
