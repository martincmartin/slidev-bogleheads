<script setup lang="ts">
// A cloud of short phrases that fills the slide. On a step from the previous
// or the next slide, the phrases appear one after another; on a jump (a
// reload, a link, the overview) and in print, the full cloud shows at once.
// See docs/charts.md.
import { onSlideEnter } from '@slidev/client'
import { nextTick, ref } from 'vue'

const props = defineProps<{ phrases: readonly string[] }>()

// In seconds: the time between two phrases. The time that one takes to
// appear is the CSS animation-duration.
const STAGGER = 0.35
// For each phrase in turn: a small tilt in degrees, and a shift up or down in
// CSS px, so that the phrases do not line up in rows.
const TILTS = [-3, 2, -1.5, 3, -2, 1]
const SHIFTS = [0, 14, -10, 8, -16, 4, -6, 12]

const phase = ref<'posed' | 'hidden' | 'playing'>('posed')

onSlideEnter((to, from) => {
  if (from === undefined || Math.abs(to - from) !== 1) {
    phase.value = 'posed'
    return
  }
  phase.value = 'hidden'
  // Start the animation after the hidden state is drawn, so that it runs from
  // the start.
  void nextTick(() => requestAnimationFrame(() => (phase.value = 'playing')))
})

const lengths = props.phrases.map((phrase) => phrase.length)
const [shortest, longest] = [Math.min(...lengths), Math.max(...lengths)]
// From 0 for the shortest phrase (--chart-cloud-largest-size) to 1 for the
// longest (--chart-cloud-smallest-size).
const shrink = (phrase: string): number =>
  longest > shortest ? (phrase.length - shortest) / (longest - shortest) : 0
</script>

<template>
  <div class="phrase-cloud" :class="`phrase-cloud-${phase}`">
    <span
      v-for="(phrase, index) in phrases"
      :key="phrase"
      class="phrase"
      :style="{
        '--phrase-shrink': shrink(phrase),
        rotate: `${String(TILTS[index % TILTS.length] ?? 0)}deg`,
        translate: `0 ${String(SHIFTS[index % SHIFTS.length] ?? 0)}px`,
        animationDelay: `${String(index * STAGGER)}s`,
      }"
      >{{ phrase }}</span
    >
  </div>
</template>

<style scoped>
.phrase-cloud {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-content: center;
  align-items: center;
  gap: 1.1rem 1.6rem;
  height: 100%;
  padding: 1rem 2rem;
}
.phrase {
  font-size: calc(
    var(--chart-cloud-largest-size) - var(--phrase-shrink) *
      (var(--chart-cloud-largest-size) - var(--chart-cloud-smallest-size))
  );
  padding: 0.35em 0.8em;
  border-radius: 1.2em;
  background: var(--palette-panel);
  color: var(--palette-ink);
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}
.phrase-cloud-hidden .phrase {
  opacity: 0;
}
.phrase-cloud-playing .phrase {
  animation-name: phrase-appear;
  animation-duration: 0.5s;
  animation-timing-function: cubic-bezier(0.2, 0.9, 0.3, 1.3);
  animation-fill-mode: both;
}
@keyframes phrase-appear {
  from {
    opacity: 0;
    scale: 0.6;
  }
  to {
    opacity: 1;
    scale: 1;
  }
}
</style>
