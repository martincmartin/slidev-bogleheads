<script setup lang="ts">
// Horizontal bars, one row for each item: an HTML label that wraps, then the
// bar and its value. An optional ruler under the bars marks the scale; the
// slot "ruler-label" fills the cell to its left. With a reveal order, each
// row appears on a click of its own. See docs/charts.md.
import { computed } from 'vue'
import { clicksFromOrder, formatShare, type BarItem, type Tick } from '../lib/charts.ts'
import ChartLabel from './ChartLabel.vue'
import ChartRuler from './ChartRuler.vue'

const props = withDefaults(
  defineProps<{
    items: readonly BarItem[]
    /** The value at the full width of a bar. The default is the largest value. */
    max?: number
    /**
     * The text after each bar: the value with `digits` decimals ('number'),
     * its percentage of `total` ('share'), or no text ('none').
     */
    valueFormat?: 'number' | 'share' | 'none'
    /** The 100% of a share. The default is the sum of the values; give it when one person can be in several bars. */
    total?: number
    digits?: number
    /** The marks of the ruler. No ruler if there are none. */
    ticks?: readonly Tick[]
    /** The 1-based positions of the rows in the order they appear, one click each. Empty: all at once. */
    revealOrder?: readonly number[]
  }>(),
  { max: undefined, valueFormat: 'number', total: undefined, digits: 0, ticks: () => [], revealOrder: () => [] },
)

// The width of the value text after the longest bar, in CSS px.
const VALUE_WIDTH = 64

const scaleMax = computed(() => props.max ?? Math.max(...props.items.map((item) => item.value)))
const total = computed(() => props.total ?? props.items.reduce((sum, item) => sum + item.value, 0))
// The width of a bar at scaleMax. The ruler has the same width.
const scaleWidth = computed(() => (props.valueFormat === 'none' ? '100%' : `calc(100% - ${String(VALUE_WIDTH)}px)`))
const fraction = (value: number): number => (scaleMax.value > 0 ? value / scaleMax.value : 0)
const clicks = computed(() => clicksFromOrder(props.revealOrder, props.items.length))
const valueText = (value: number): string =>
  props.valueFormat === 'share' ? formatShare(value, total.value) : value.toFixed(props.digits)
</script>

<template>
  <div class="bar-chart">
    <template v-for="(item, index) in items" :key="index">
      <ChartLabel v-click="clicks[index] ?? false" :text="item.label" />
      <div v-click="clicks[index] ?? false" class="bar-track">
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
      <ChartRuler class="bar-ruler" :ticks="ticks" :max="scaleMax" :style="{ width: scaleWidth }" />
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
</style>
