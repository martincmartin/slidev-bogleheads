<script setup lang="ts">
// A chart label in HTML, so that it wraps: a bold heading and an optional
// description, split by splitLabel. The parent sets the width.
import { computed } from 'vue'
import { splitLabel } from '../lib/labels.ts'

const props = defineProps<{ text: string }>()
const parts = computed(() => splitLabel(props.text))
</script>

<template>
  <div class="chart-label">
    <div class="chart-label-heading">{{ parts.heading }}</div>
    <div v-if="parts.description" class="chart-label-description">
      {{ parts.description }}
    </div>
  </div>
</template>

<style scoped>
.chart-label {
  color: var(--palette-ink);
}
.chart-label-heading {
  font-size: var(--chart-heading-size);
  font-weight: 600;
  line-height: 1.25;
}
.chart-label-description {
  margin-top: 0.15em;
  font-size: var(--chart-description-size);
  line-height: 1.3;
  color: var(--palette-muted);
}
</style>
