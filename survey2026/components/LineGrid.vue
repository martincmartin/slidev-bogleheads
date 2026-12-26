<script setup lang="ts">
// Small multiples: a grid of small line charts, one for each item, all on one
// scale. The first chart of each row has the scale's labels at its left, and
// each chart names the two ends of its x axis. See docs/charts.md.
import { computed } from 'vue'
import {
  layoutLine,
  scaleFraction,
  type LinePanel,
  type Tick,
} from '../lib/charts.ts'

const props = defineProps<{
  panels: readonly LinePanel[]
  /** The value at the top of the scale. 0 is at the bottom. */
  max: number
  ticks: readonly Tick[]
  /** The names of the first and the last step of the x axis. */
  ends: readonly [string, string]
}>()

const COLUMNS = 4
// The plot of each panel, in CSS px: COLUMNS plots, the scale's labels and the
// gaps fill the content width (868 px).
const GEOMETRY = { width: 178, height: 150, inset: 12 }
const DOT_RADIUS = 6

const charts = computed(() =>
  props.panels.map((panel) => ({
    panel,
    points: layoutLine(panel.values, props.max, GEOMETRY),
  })),
)
const heightOf = (tick: Tick): number =>
  GEOMETRY.height * (1 - scaleFraction(tick.value, props.max))
</script>

<template>
  <div
    class="line-grid"
    :style="{
      gridTemplateColumns: `1fr repeat(${COLUMNS}, ${GEOMETRY.width}px)`,
    }"
  >
    <template v-for="({ panel, points }, index) in charts" :key="panel.label">
      <div
        v-if="index % COLUMNS === 0"
        class="line-scale"
        :style="{ height: `${GEOMETRY.height}px` }"
      >
        <div
          v-for="tick in ticks"
          :key="tick.value"
          class="line-tick"
          :style="{ top: `${heightOf(tick)}px` }"
        >
          {{ tick.label }}
        </div>
      </div>
      <div class="line-panel">
        <div class="line-heading">{{ panel.label }}</div>
        <svg
          class="line-plot"
          :width="GEOMETRY.width"
          :height="GEOMETRY.height"
        >
          <line
            v-for="tick in ticks"
            :key="tick.value"
            class="line-gridline"
            :class="{ axis: tick.value === 0 }"
            x1="0"
            :x2="GEOMETRY.width"
            :y1="heightOf(tick)"
            :y2="heightOf(tick)"
          />
          <polyline
            class="line"
            :points="points.map((point) => `${point.x},${point.y}`).join(' ')"
          />
          <circle
            v-for="point in points"
            :key="point.x"
            class="line-dot"
            :cx="point.x"
            :cy="point.y"
            :r="DOT_RADIUS"
          />
        </svg>
        <div class="line-ends">
          <span>{{ ends[0] }}</span>
          <span>{{ ends[1] }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.line-grid {
  display: grid;
  column-gap: 1.25rem;
  row-gap: 1rem;
  align-items: end;
  font-size: var(--chart-small-size);
  line-height: 1.25;
  color: var(--palette-ink);
}
.line-scale {
  position: relative;
  /* Level with the plots: the names of the x axis's ends are under them. */
  margin-bottom: calc(var(--chart-small-size) * 1.25 + 6px);
}
.line-tick {
  position: absolute;
  right: 0;
  transform: translateY(-50%);
}
.line-heading {
  margin-bottom: 0.5rem;
  font-size: var(--chart-heading-size);
  font-weight: 600;
}
.line-plot {
  display: block;
  overflow: visible;
}
.line-gridline {
  stroke: var(--palette-panel);
  stroke-width: 1.5;
}
.line-gridline.axis {
  stroke: var(--palette-neutral);
  stroke-width: 1;
}
.line {
  fill: none;
  stroke: var(--palette-data);
  stroke-width: 4;
  stroke-linejoin: round;
}
.line-dot {
  fill: var(--palette-data);
  stroke: var(--palette-background);
  stroke-width: 1.5;
}
.line-ends {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
}
</style>
