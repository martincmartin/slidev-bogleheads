<script setup lang="ts">
// A pie with an HTML label beside each wedge. The wedges show at once; each
// click shows one more label, in the order of the items. See docs/charts.md.
import { computed } from 'vue'
import { layoutPie, type PieItem } from '../lib/charts.ts'
import ChartLabel from './ChartLabel.vue'

const props = defineProps<{ items: readonly PieItem[] }>()

// In CSS px of the Slidev canvas: the content width of a default layout.
// labelHeight fits a heading and 4 lines of description; headingCenter is
// half the heading's line height (--chart-heading-size × 1.25).
const GEOMETRY = { width: 868, height: 390, radius: 118, labelWidth: 290, labelHeight: 125, headingCenter: 12.5 }

const slices = computed(() => layoutPie(props.items.map((item) => item.value), GEOMETRY))
const callouts = computed(() =>
  props.items.map((item, index) => {
    const slice = slices.value[index]
    if (slice === undefined) throw new Error('layoutPie must return one slice for each item')
    return { item, slice }
  }),
)
</script>

<template>
  <div class="pie-chart" :style="{ width: `${GEOMETRY.width}px`, height: `${GEOMETRY.height}px` }">
    <svg class="pie-wedges" :viewBox="`0 0 ${GEOMETRY.width} ${GEOMETRY.height}`" aria-hidden="true">
      <path v-for="(callout, index) in callouts" :key="index" :d="callout.slice.path" :fill="callout.item.color" />
    </svg>
    <div v-for="(callout, index) in callouts" :key="index" v-click class="pie-callout">
      <svg class="pie-leader" :viewBox="`0 0 ${GEOMETRY.width} ${GEOMETRY.height}`" aria-hidden="true">
        <line
          :x1="callout.slice.leaderStart.x"
          :y1="callout.slice.leaderStart.y"
          :x2="callout.slice.leaderEnd.x"
          :y2="callout.slice.leaderEnd.y"
        />
      </svg>
      <div
        class="pie-label"
        :style="{
          left: callout.slice.side === 'right' ? `${GEOMETRY.width - GEOMETRY.labelWidth}px` : '0px',
          top: `${callout.slice.labelTop}px`,
          width: `${GEOMETRY.labelWidth}px`,
          textAlign: callout.slice.side === 'right' ? 'left' : 'right',
        }"
      >
        <ChartLabel :text="callout.item.label" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.pie-chart {
  position: relative;
}
.pie-wedges,
.pie-leader {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.pie-wedges path {
  stroke: var(--chart-surface);
  stroke-width: 2px;
  stroke-linejoin: round;
}
.pie-callout {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.pie-leader line {
  stroke: var(--chart-rule);
  stroke-width: 1.5px;
}
.pie-label {
  position: absolute;
}
</style>
