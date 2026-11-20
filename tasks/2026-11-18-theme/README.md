# 2026-11-18 Theme

The shared theme of the Bogleheads talks: colour scheme, fonts and visual
style. See [PLAN.md](PLAN.md).

- `PLAN.md`: the requirements, the options, the room numbers and the open
  decisions.
- `deck/`: the comparison deck: the chosen scheme (Paper, amber accent
  text, the pale-blue-first ramp) on four sample slides. `comparison.ts`
  lists the accents and the ramps to compare. `pnpm install`, then `pnpm dev` (or `pnpm build`).
  `comparison.ts` lists the choices; `scripts/make-slides.ts` writes
  `slides.md` from it.
- `deck/scripts/colours.ts`: the contrast and separation of the scheme's
  colours, each accent and each ramp in the measured venue.
- `search/blue-ramp.ts`: the search for a grey-first blue ramp, with the
  best grey, on Paper or (mirrored) on Navy. `node search/blue-ramp.ts
  [paper | navy] [background ...]`.
- `search/background-separation.ts`: each ramp level's separation from its
  own background in the room, split into lightness and colour.
- `search/hue-sweep.ts`: the Paper & Blue search for any hue on Paper, or
  for each 30-degree hue window (`--sweep`). Its first lines give the
  options.
- `search/navy-ink.ts`: for each navy hue, the ink with the most chroma at
  the text floor, and how navy it looks at three room lights; its output is
  `search/navy-ink.out.txt`.
- `search/ten-hues.ts`: the best ramp in each of ten named hues, and its
  scores for normal vision and two kinds of colour blindness; its output is
  `search/ten-hues.out.txt`. `search/ten-hues-navy.ts`: the same on navy,
  mirrored; its output is `search/ten-hues-navy.out.txt`.
- `search/accent-sweep.ts`: for each hue, the accent-text colour with the
  best balance on Paper, its separation from the blue ramp, and its
  separation from the ink for colour-blind viewers. Its first lines give the
  options.
- `search/colour-blind.ts`: the weakest pair of each Paper ramp for normal
  vision and simulated deuteranopia and protanopia, and the best grey-to-black
  ramp.
- `deck/scripts/shots.ts`: after `pnpm build`, a screenshot of each slide in
  Chromium, Firefox and WebKit, offline.

2026-11-19: `survey2026` moved into this repository with its history (the
open decision "when `survey2026` moves in"). The repository is now in
`bogleheads/main/`, with worktrees beside it (`../../AGENTS.md`,
"Worktrees").

2026-11-20: the chosen colours are now in `../../theme/palette.css`, and the
roles in `../../docs/theme.md`; `deck/` keeps its own values as the record.
