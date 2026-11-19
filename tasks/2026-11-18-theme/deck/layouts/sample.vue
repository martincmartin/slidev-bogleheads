<script setup lang="ts">
// One sample slide: a scheme and a font pairing (CSS classes, styles/index.css)
// applied to one kind of sample. The frontmatter gives the three ids.
import { computed } from 'vue'

import { choice, FONTS, KINDS, SCHEMES } from '../comparison.ts'
import type { Kind } from '../comparison.ts'

const props = defineProps<{ scheme: string; font: string; kind: string }>()

const scheme = computed(() => choice(SCHEMES, props.scheme))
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
  <div class="slidev-layout sample" :class="[`scheme-${scheme.id}`, `font-${font.id}`]">
    <div class="sample-body">
      <TitleSample v-if="kind === 'title'" />
      <NumberSample v-else-if="kind === 'number'" />
      <DotsSample v-else-if="kind === 'dots'" />
      <PieSample v-else />
    </div>
    <div class="sample-tag">{{ scheme.name }}</div>
  </div>
</template>
