<script setup lang="ts">
// The pie with an ordered ramp: large touching areas, which separate with much
// smaller colour steps than small marks. Direct labels, no legend box.
import { computed } from 'vue'

import { LEVELS, levelPercent, PIE_ACCENT_WORD, topLevel } from '../comparison.ts'

const GAP = 0.8 // degrees of background between wedges
const gradient = computed(() => {
  let start = 0
  const stops = LEVELS.map((_level, index) => {
    const end = start + (levelPercent(index) / 100) * 360
    const colour = `var(--palette-sequential-${String(index + 1)})`
    const stop = `${colour} ${String(start + GAP / 2)}deg ${String(end - GAP / 2)}deg, var(--palette-background) ${String(end - GAP / 2)}deg ${String(end + GAP / 2)}deg`
    start = end
    return stop
  })
  return `conic-gradient(${stops.join(', ')})`
})

/** A label split around the accent word: the top level's label shows it as accent text. */
function labelParts(index: number): { before: string; accent: string; after: string } {
  const name = LEVELS[index]?.name ?? ''
  const at = index === topLevel() ? name.indexOf(PIE_ACCENT_WORD) : -1
  if (at < 0) {
    return { before: name, accent: '', after: '' }
  }
  return { before: name.slice(0, at), accent: PIE_ACCENT_WORD, after: name.slice(at + PIE_ACCENT_WORD.length) }
}
</script>

<template>
  <div class="pie-sample">
    <h1 class="headline">Most want depth beyond the basics.</h1>
    <div class="figure">
      <div class="pie" :style="{ background: gradient }" />
      <ol class="labels">
        <li v-for="(level, index) in LEVELS" :key="level.name">
          <span class="swatch" :style="{ background: `var(--palette-sequential-${String(index + 1)})` }" />
          <span class="percent">{{ levelPercent(index) }}%</span>
          <span>{{ labelParts(index).before }}<span class="mark">{{ labelParts(index).accent }}</span>{{ labelParts(index).after }}</span>
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
.figure {
  display: flex;
  align-items: center;
  gap: 64px;
  margin-top: 40px;
}
.pie {
  width: 320px;
  height: 320px;
  border-radius: 50%;
}
.labels {
  list-style: none;
  padding: 0;
  font-size: 22px;
}
.labels li {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0;
}
.swatch {
  width: 22px;
  height: 22px;
  border-radius: 4px;
}
.percent {
  min-width: 56px;
  font-family: var(--font-head);
  font-weight: var(--head-weight);
  font-size: 28px;
}
</style>
