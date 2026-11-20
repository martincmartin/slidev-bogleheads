---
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

This file is made by `scripts/make-slides.ts`. Do not edit it.

---
layout: sample
accent: amber
font: source
kind: title
---

---
layout: sample
accent: amber
font: source
kind: number
---

---
layout: sample
ramp: pale-blue-first
font: source
kind: dots
---

---
layout: sample
accent: amber
ramp: pale-blue-first
font: source
kind: pie
---
