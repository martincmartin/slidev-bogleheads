// Writes slides.md: a first slide that says how to read the deck, then one
// slide for each scheme, font pairing and kind of sample, in that order.
// Usage: node scripts/make-slides.ts
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { FONTS, KINDS, SCHEMES } from '../comparison.ts'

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

Each colour scheme, with each font pairing, on four sample slides: title, one number, a dot plot, a pie.
The tag at the bottom right names the scheme.

This file is made by \`scripts/make-slides.ts\`. Do not edit it.
`

export function slides(): string {
  const parts = [HEADMATTER]
  for (const scheme of SCHEMES) {
    for (const font of FONTS) {
      for (const kind of KINDS) {
        parts.push(`---\nlayout: sample\nscheme: ${scheme.id}\nfont: ${font.id}\nkind: ${kind}\n---\n`)
      }
    }
  }
  return parts.join('\n')
}

if (import.meta.main) {
  await writeFile(fileURLToPath(new URL('../slides.md', import.meta.url)), slides())
}
