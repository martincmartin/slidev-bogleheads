<script setup lang="ts">
// Horizontal bars, one row for each item: an HTML label that wraps, then the
// bar and its value. An optional ruler under the bars marks the scale; the
// slot "ruler-label" fills the cell to its left. See docs/charts.md.
import { computed } from 'vue'
import { formatShare, type BarItem, type Tick } from '../lib/charts.ts'
import ChartLabel from './ChartLabel.vue'

const props = withDefaults(
  defineProps<{
    items: readonly BarItem[]
    /** The value at the full width of a bar. The default is the largest value. */
    max?: number
    /**
     * The text after each bar: the value with `digits` decimals ('number'),
     * its percentage of the sum of the values ('share'), or no text ('none').
     */
    valueFormat?: 'number' | 'share' | 'none'
    digits?: number
    /** The marks of the ruler. No ruler if there are none. */
    ticks?: readonly Tick[]
  }>(),
  { max: undefined, valueFormat: 'number', digits: 0, ticks: () => [] },
)

// The width of the value text after the longest bar, in CSS px.
const VALUE_WIDTH = 64

const scaleMax = computed(() => props.max ?? Math.max(...props.items.map((item) => item.value)))
const total = computed(() => props.items.reduce((sum, item) => sum + item.value, 0))
// The width of a bar at scaleMax. The ruler has the same width.
const scaleWidth = computed(() => (props.valueFormat === 'none' ? '100%' : `calc(100% - ${String(VALUE_WIDTH)}px)`))
const fraction = (value: number): number => (scaleMax.value > 0 ? value / scaleMax.value : 0)
const valueText = (value: number): string =>
  props.valueFormat === 'share' ? formatShare(value, total.value) : value.toFixed(props.digits)
</script>

<template>
  <div class="bar-chart">
    <template v-for="(item, index) in items" :key="index">
      <ChartLabel :text="item.label" />
      <div class="bar-track">
        <div
          class="bar"
          :style="{
            width: `calc(${scaleWidth} * ${fraction(item.value)})`,
            background: item.color ?? 'var(--chart-bar)',
          }"
        />
        <span v-if="valueFormat !== 'none'" class="bar-value">{{ valueText(item.value) }}</span>
      </div>
    </template>
    <template v-if="ticks.length > 0">
      <div class="bar-ruler-label"><slot name="ruler-label" /></div>
      <div class="bar-ruler" :style="{ width: scaleWidth }">
        <div v-for="tick in ticks" :key="tick.value" class="bar-tick" :style="{ left: `${fraction(tick.value) * 100}%` }">
          <div class="bar-tick-label">{{ tick.label }}</div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.bar-chart {
  display: grid;
  grid-template-columns: minmax(0, var(--chart-bar-label-share, 3fr)) minmax(0, var(--chart-bar-track-share, 2fr));
  column-gap: 1.5rem;
  row-gap: var(--chart-bar-row-gap, 0.9rem);
  align-items: center;
}
.bar-track {
  display: flex;
  align-items: center;
  gap: 0.5em;
}
.bar {
  flex: none;
  height: var(--chart-bar-height, 1.6rem);
  border-radius: 0 4px 4px 0;
}
.bar-value {
  font-size: var(--chart-heading-size);
  font-variant-numeric: tabular-nums;
  color: var(--chart-ink);
}
.bar-ruler,
.bar-ruler-label {
  align-self: start;
  margin-top: 0.4rem;
  /* The tick labels hang below the line, on one line. */
  height: calc(var(--chart-small-size) * 1.25 + 8px);
}
.bar-ruler {
  position: relative;
  border-top: 1px solid var(--chart-rule);
}
.bar-ruler-label {
  /* Level with the tick labels: 8 px below the ruler's 1 px line. */
  padding-top: 9px;
  /* Room for the left half of the first tick label, which is centred on its tick. */
  padding-right: 2.5em;
  font-size: var(--chart-small-size);
  line-height: 1.25;
  color: var(--chart-ink-muted);
}
.bar-tick {
  position: absolute;
  top: 0;
  height: 6px;
  border-left: 1px solid var(--chart-rule);
}
.bar-tick-label {
  position: absolute;
  top: 8px;
  left: 0;
  width: max-content;
  transform: translateX(-50%);
  font-size: var(--chart-small-size);
  line-height: 1.25;
  text-align: center;
  color: var(--chart-ink-muted);
}
</style>
