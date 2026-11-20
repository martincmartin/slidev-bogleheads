# Plan: the survey deck in the shared theme

The user asked (2026-11-20) to update the survey deck to the shared theme of
the Bogleheads talks (`../../../tasks/2026-11-18-theme/PLAN.md`, "Status";
the colour roles in `../../../docs/theme.md`). Room numbers below are at the
design flare $F = 0.3$ (`lib/venue.ts`), against the floors of
`docs/venue.md`: text 3.47:1, large text 3.00:1, a data mark 2.89:1.

## What the theme asks, and what it meets in this deck

- **Paper `#faf7f0`, not white.** Every contrast drops a little. Ink
  `#161616` is 3.58:1 (passes text). The deck's muted text `#34373a` falls
  to 3.31:1 and its line colour `#5a5e62` to 2.78:1: both fail.
- **The pale-blue-first ramp for the four levels.** Its levels are 1.32,
  1.57, 2.33 and 2.98:1 against the paper: three are under the mark floor.
  Its weakest pair is 0.46 of "apart at a glance", under the deck's
  small-mark rule (CIE76 30). The user chose it with these numbers, pending
  the venue measurement (theme task, 2026-11-20 entries).
- **Text in the pie's wedges.** White or ink text on the levels: 1.39 or
  2.72, 1.65 or 2.28, 2.45 or 1.54, 3.14 or 1.20:1. Only the darkest level
  passes the large-text floor, with white.
- **Amber accent text `#bd7300`: 2.21:1**, under the large-text floor. The
  theme accepted this: in this room no colour both passes and looks
  different from the ink.
- **Fonts:** Source Serif 4 (600) for headings and numbers, Inter for the
  rest, in place of PT Serif.
- **The theme is light only.** The deck's dark mode is not checked against
  the room.

## Decisions

1. **Colours by role, from one shared file.** The values go in
   `theme/palette.css` at the repository's root, one `:root` rule. The deck
   imports it, and names colours only as `--palette-*`. Pro: one place for
   each value, as `docs/theme.md` asks; the next talk imports the same file.
   Con: the dev server must be allowed to serve a file outside the deck
   (`vite.config.ts`, `server.fs.allow`). A full theme package (a Slidev
   theme or addon, as the STEM talks have) is not needed yet: the fonts must
   come from each deck's own `node_modules`, and the layouts are seriph's.
2. **Roles that the room adds.** The theme deck used `--palette-muted`
   (`#6b6b6b`) for lines and its tag; in this deck it would fail both as
   text (2.58:1) and as a mark. So:
   - `--palette-muted`: secondary text, `#222222` (3.50:1). The lightest
     neutral grey that passes is `#252525` (3.48:1): in this room muted text
     is nearly ink, as `docs/venue.md` already says ("use size, weight or
     position").
   - `--palette-neutral` (new): chart lines and data marks with no message
     (single-series bars), `#555555`, the lightest neutral grey at the mark
     floor (2.91:1). The theme's "everything else in one neutral".
   - `--palette-panel` (the STEM name): a fill that separates an area,
     `#ece8df`, the step from the paper that the deck's box `#eef1f4` had
     from white (1.14:1 on a laptop).
3. **Bars in the neutral, not in a blue.** The bars were `#0050c0`, the
   colour of level 2, so they looked like that level's data, against
   `docs/charts.md` ("an entity keeps its colour"). The theme gives colour
   only to the point. Options: the neutral (chosen), the darkest blue
   (2.98:1, but it is the Advanced level), the accent (every bar would be
   "the point").
4. **The pie's percentages always outside the rim.** Only one of four
   levels can carry text. Options: always outside (chosen: the layout
   already does this for thin wedges, so it removes code: the inside
   placement and the text colour of each level); the percentage in the
   label (changes the labels' layout); ink or white text by level (fails).
5. **The checks follow the theme's rules** (`lib/venue.test.ts`), since the
   user accepted the theme's numbers:
   - The levels: each 1.3:1 or more against the paper, and lighter to
     darker in order (the theme's rules for the ramp), in place of the mark
     floor and the small-mark rule. `SMALL_MARK_DELTA_E` and `roomDeltaE`
     go: nothing else uses them.
   - The accent: not checked against the large-text floor, with the reason.
   - Text, muted text, the neutral: the same floors as before.
6. **The accent** goes where the theme's samples put it: the two large
   numbers of "Many of You Offered to Help". No other slide has one point
   in a word.
7. **Light mode only:** `colorSchema: light`, and the dark-mode tokens go.
8. **Fonts:** Inter 400, 400 italic and 600; Source Serif 4 600 for h1, the
   cover, the pie's percentages and the large numbers. Bold (700) becomes
   600, the weight that is loaded.

Not in this task: the theme's layout rules (left-aligned cover, a kicker,
sentence-case titles). They change the slides' text and layout, not their
colours and fonts; the user can ask for them.

## Done, 2026-11-20

As planned, with one change to the pie. With the percentages outside the
rim, a value at 3 o'clock ran into the right label column ("21%" over the
first label): the gap between the rim and the column was 26 px, and a value
needs about 59. The labels went from 290 to 260 px wide and the radius from
118 to 112, which leaves the room (599 ≤ 602). At 260 px, and in Inter
(wider than PT Serif), a heading can wrap to 2 lines and a description to
5, so `labelHeight` went from 125 to 160. `layoutPie` now throws if a value
runs into its label column, with a test.

Evidence: `pnpm validate` passes (format, types, lint, tests, build).
`pnpm browsers` showed all 26 clicks in Chromium, Firefox and WebKit, with no
outside requests and no page errors; the last click of each slide was looked
at in Chromium and WebKit, and the pie's first and last click in all three.
The dev server serves `../theme/palette.css` (HTTP 200) and still refuses a
file outside its allow list (403).

2026-11-20: the user found the grey bars dreadful (decision 3). Bars are now
blue: a new role, `--palette-data`, set to the ramp's level 3 (`#067ddf`,
2.33:1 in the room), so that blue is the colour of data and amber the point.
Options given: azure, level 3 (chosen: the liveliest); navy, level 4 (2.98:1,
holds even the mark floor, but heavy); amber (it would use up the accent).
A bar is a large area, like a wedge, so the check holds it to `LEVEL_FLOOR`,
not to the mark floor. The cost: the bars have the colour of the "Mostly
intermediate/deeper" level; the bar slides have no legend, and their titles
say what the bars are. The neutral grey is now for lines only.

2026-11-20: the user chose linked accents (`../../../docs/theme.md`, "Visual
style"): on most slides a headline word in the accent, and the chart's items
that it names in the accent too. The words: "conversation", "depth", "Taxes
and open discussion" (the top two bars), "Three", "life changes" (five topic
bars), "discussion" (the two discussion formats). "What we heard" and the
volunteers slide (its numbers are in the accent) have none. Options ranked:
linked accents (chosen); a headline word only; the accent on the volunteer
numbers only. The headlines have no full stop: the user rejected it.

2026-11-20: the dot plot has direct labels (`../../../docs/theme.md`,
"Visual style"), as the user chose: under the Boglehead Basics row (the last
row, where the dots spread most), with the ruler moved to the top and its
labels above its line, so that the line is between the labels and the dots.
Options ranked: labels under the last row with the ruler on top (chosen);
the ruler at the bottom with the labels between the last row and the ruler
(two bands of small text, easy to confuse); labels above the last row (the
Medicare dots are in the way). Each label keeps the legend's full text, the
name and the size. The least gap between labels is 28 px: the user asked for
more than the first 14. The labels run Advanced to Foundational, because the
basics fall with the level; the user accepts that.