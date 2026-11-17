<script setup lang="ts">
// Columns of ranked entries, best at the top. A curve links the same item in
// neighbouring columns. Every entry shows its label, so each column reads on
// its own. See docs/charts.md.
import { computed } from 'vue'
import { rankLinks, type RankColumn } from '../lib/charts.ts'

const props = withDefaults(
  defineProps<{
    columns: readonly RankColumn[]
    /** The number of decimals of each value. */
    digits?: number
  }>(),
  { digits: 1 },
)

// In CSS px of the Slidev canvas: the content width of a default layout.
const WIDTH = 868
const HEIGHT = 400
const HEADER_HEIGHT = 72
const BOX_WIDTH = 168
const BOX_GAP = 8

const rows = computed(() => Math.max(1, ...props.columns.map((column) => column.entries.length)))
const rowHeight = computed(() => (HEIGHT - HEADER_HEIGHT) / rows.value)
const columnX = (index: number): number =>
  props.columns.length <= 1 ? 0 : (index * (WIDTH - BOX_WIDTH)) / (props.columns.length - 1)
const rowY = (row: number): number => HEADER_HEIGHT + row * rowHeight.value

const links = computed(() =>
  rankLinks(props.columns).map((link) => {
    const x1 = columnX(link.columnIndex) + BOX_WIDTH
    const x2 = columnX(link.columnIndex + 1)
    const y1 = rowY(link.fromRow) + rowHeight.value / 2
    const y2 = rowY(link.toRow) + rowHeight.value / 2
    const middle = (x1 + x2) / 2
    return `M ${String(x1)} ${String(y1)} C ${String(middle)} ${String(y1)}, ${String(middle)} ${String(y2)}, ${String(x2)} ${String(y2)}`
  }),
)
</script>

<template>
  <div class="rank-columns" :style="{ width: `${WIDTH}px`, height: `${HEIGHT}px` }">
    <svg class="rank-links" :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" aria-hidden="true">
      <path v-for="(path, index) in links" :key="index" :d="path" />
    </svg>
    <template v-for="(column, columnIndex) in columns" :key="columnIndex">
      <div
        class="rank-header"
        :style="{ left: `${columnX(columnIndex)}px`, width: `${BOX_WIDTH}px`, height: `${HEADER_HEIGHT - BOX_GAP}px`, borderColor: column.color }"
      >
        <div class="rank-heading">{{ column.heading }}</div>
        <div class="rank-count">n = {{ column.count }}</div>
      </div>
      <div
        v-for="(entry, row) in column.entries"
        :key="row"
        class="rank-entry"
        :style="{
          left: `${columnX(columnIndex)}px`,
          top: `${rowY(row) + BOX_GAP / 2}px`,
          width: `${BOX_WIDTH}px`,
          height: `${rowHeight - BOX_GAP}px`,
        }"
      >
        <span class="rank-label">{{ entry.label }}</span>
        <span class="rank-value">{{ entry.value.toFixed(digits) }}</span>
      </div>
    </template>
  </div>
</template>

<style scoped>
.rank-columns {
  position: relative;
  color: var(--chart-ink);
}
.rank-links {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.rank-links path {
  fill: none;
  stroke: var(--chart-rule);
  stroke-width: 2px;
}
.rank-header {
  position: absolute;
  top: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  border-bottom: 4px solid;
  padding-bottom: 4px;
}
.rank-heading {
  font-size: var(--chart-description-size);
  font-weight: 700;
  line-height: 1.2;
}
.rank-count {
  font-size: var(--chart-small-size);
  color: var(--chart-ink-muted);
}
.rank-entry {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4em;
  padding: 0 0.6em;
  border-radius: 4px;
  background: var(--chart-box);
}
.rank-label {
  font-size: var(--chart-description-size);
  font-weight: 700;
  line-height: 1.15;
}
.rank-value {
  font-size: var(--chart-small-size);
  font-variant-numeric: tabular-nums;
  color: var(--chart-ink-muted);
}
</style>
