// Writes slides.md: a first slide that says how to read the deck, then for
// each kind of sample, one slide for each accent colour, ramp and font
// pairing, so that the choices of one kind are side by side. A kind with no
// accent text, or with no ramp, does not repeat for that choice.
// Usage: node scripts/make-slides.ts
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { ACCENTS, FONTS, KINDS, KINDS_WITH_RAMP, KINDS_WITHOUT_ACCENT, RAMPS } from '../comparison.ts'

const HEADMATTER = `---
theme: default
title: Bogleheads theme comparison
aspectRatio: 16/10
colorSchema: light
# Offline: the fonts come from Fontsource (styles/index.css), not from Google.
fonts:
  sans: Inter
  serif: Source Serif 4
  mono: Courier New
  provider: none
transition: none
drawings:
  enabled: false
favicon: /favicon.svg
layout: default
---

# Bogleheads theme comparison

Each accent colour and each ramp on Paper, on four sample slides: title, one number, a dot plot, a pie.
The slides of one kind come together. Only the dot plot and the pie use a ramp; the dot plot has no accent text.
The tag at the bottom right names the accent and the ramp.

This file is made by \`scripts/make-slides.ts\`. Do not edit it.
`

export function slides(): string {
  const parts = [HEADMATTER]
  for (const kind of KINDS) {
    const accents = KINDS_WITHOUT_ACCENT.includes(kind) ? [undefined] : ACCENTS
    const ramps = KINDS_WITH_RAMP.includes(kind) ? RAMPS : [undefined]
    for (const accent of accents) {
      for (const ramp of ramps) {
        for (const font of FONTS) {
          const accentLine = accent === undefined ? '' : `accent: ${accent.id}\n`
          const rampLine = ramp === undefined ? '' : `ramp: ${ramp.id}\n`
          parts.push(`---\nlayout: sample\n${accentLine}${rampLine}font: ${font.id}\nkind: ${kind}\n---\n`)
        }
      }
    }
  }
  return parts.join('\n')
}

if (import.meta.main) {
  await writeFile(fileURLToPath(new URL('../slides.md', import.meta.url)), slides())
}
