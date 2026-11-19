# 2026-11-18 Theme

The shared theme of the Bogleheads talks: colour scheme, fonts and visual
style. See [PLAN.md](PLAN.md).

- `PLAN.md`: the requirements, the options, the room numbers and the open
  decisions.
- `deck/`: the comparison deck: each colour scheme with each font pairing,
  on four sample slides. `pnpm install`, then `pnpm dev` (or `pnpm build`).
  `comparison.ts` lists the choices; `scripts/make-slides.ts` writes
  `slides.md` from it.
- `deck/scripts/colours.ts`: the contrast and separation of each scheme's
  colours in the measured venue.
- `search/blue-ramp.ts`: the search for a grey-first blue ramp, with the
  best grey, on Paper or (mirrored) on Navy. `node search/blue-ramp.ts
  [paper | navy] [background ...]`.
- `search/background-separation.ts`: each ramp level's separation from its
  own background in the room, split into lightness and colour.
- `deck/scripts/shots.ts`: after `pnpm build`, a screenshot of each slide in
  Chromium, Firefox and WebKit, offline.

2026-11-19: `survey2026` moved into this repository with its history (the
open decision "when `survey2026` moves in"). The repository is now in
`bogleheads/main/`, with worktrees beside it (`../../AGENTS.md`,
"Worktrees").
