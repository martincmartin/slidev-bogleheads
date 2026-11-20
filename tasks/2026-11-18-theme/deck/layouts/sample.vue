<script setup lang="ts">
// One sample slide: an accent colour, a ramp and a font pairing applied to one
// kind of sample, on the Paper scheme (styles/index.css). The frontmatter
// gives the ids; a kind with no accent text has no accent, and a kind that
// draws no chart has no ramp.
import { computed } from 'vue'

import { ACCENTS, choice, FONTS, KINDS, RAMPS } from '../comparison.ts'
import type { Kind } from '../comparison.ts'

const props = defineProps<{ accent?: string; ramp?: string; font: string; kind: string }>()

const accent = computed(() => (props.accent === undefined ? undefined : choice(ACCENTS, props.accent)))
const ramp = computed(() => (props.ramp === undefined ? undefined : choice(RAMPS, props.ramp)))
/** The palette roles of the accent and the ramp: --palette-accent, --palette-sequential-1 to -4. */
const colours = computed(() => ({
  ...(accent.value === undefined ? {} : { '--palette-accent': accent.value.colour }),
  ...Object.fromEntries((ramp.value?.colours ?? []).map((colour, index) => [`--palette-sequential-${String(index + 1)}`, colour])),
}))
const tag = computed(() =>
  [accent.value === undefined ? 'No accent text' : `${accent.value.name} ${accent.value.colour}`, ramp.value?.name]
    .filter((part) => part !== undefined)
    .join(' · '),
)
const font = computed(() => choice(FONTS, props.font))
const kind = computed((): Kind => {
  const found = KINDS.find((item) => item === props.kind)
  if (found === undefined) {
    throw new Error(`no kind "${props.kind}"; the kinds are ${KINDS.join(', ')}`)
  }
  return found
})
</script>

<template>
  <div
    class="slidev-layout sample scheme-paper"
    :class="`font-${font.id}`"
    :style="colours"
  >
    <div class="sample-body">
      <TitleSample v-if="kind === 'title'" />
      <NumberSample v-else-if="kind === 'number'" />
      <DotsSample v-else-if="kind === 'dots'" />
      <PieSample v-else />
    </div>
    <div class="sample-tag">{{ tag }}</div>
  </div>
</template>
