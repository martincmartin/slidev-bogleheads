# Plan: make the deck work at the Boston Bogleheads venue

Status: 16:10 done. Room light measured on 2026-11-18, and the light-mode
colours changed to the measured flare (the last section).

## The venue

From the user, 2026-11-17: a public library meeting room, 10:30 on a
Saturday. The lights are on. The windows are not shaded, but direct sun
does not come in. Projector: Panasonic PT-RZ570, 1920 × 1200 (16:10). Not
known: the screen size, the distance to the back row, and the room light
on the screen. This differs from the STEM talks' venue (the back room of a
bar, in the evening).

## Done: 16:10

`aspectRatio: 16/10` in the headmatter. The canvas is 980 × 612.5. Every
slide was exported at each click and checked: the layouts are the same,
with about 60 px more free height at the bottom.

## Room light: the measurements

Model: `docs/venue.md` (from the STEM talks' `docs/legibility.md`).
Contrast on white, at flare $F = 0.15$, and $F_{max}$ (4.5:1 for text, 3:1
for data marks), 2026-11-17:

- Text, title (seriph primary `#5d8392`): 4.1, 3.0, fails at 0.
- Text, subtitle (seriph draws it at 50% opacity, about `#8c8c8c`): 3.4,
  2.6, fails at 0.
- Text, `--chart-ink` `#181818`: 17.8, 5.7, 0.22.
- Text, `--chart-ink-muted` `#555b61`: 6.9, 4.0, 0.10.
- Mark, `--chart-rule` `#a9afb5` (ruler, leader lines, grey dots): 2.2,
  1.9, fails at 0.
- Mark, `--chart-approach-1` `#86b6ef`: 2.1, 1.9, fails at 0.
- Mark, `--chart-approach-2` and `--chart-bar` `#3987e5`: 3.6, 2.7, 0.09.
- Mark, `--chart-approach-3` `#1c5cab`: 6.6, 3.9, 0.29.
- Mark, `--chart-approach-4` `#0d366b`: 12.0, 5.0, 0.39.
- Mark, `--chart-highlight-1` orange `#eb6834`: 3.2, 2.5, 0.03.
- Mark, `--chart-highlight-2` violet `#6250d6`: 5.8, 3.6, 0.25.
- Mark, `--chart-highlight-3` aqua `#1baf7a`: 2.8, 2.3, fails at 0.

So the title, the subtitle and five of the eight data colours fail in a
dark room already, before any room light.

The design flare is an assumption. A 5,000-lumen-class projector on a
screen about 2.5 m wide gives on the order of 1,000 lux of white on the
screen; a lit room with daylight puts on the order of 100 to 300 lux on a
vertical screen. That is $F$ of about 0.1 to 0.3. These are rough numbers,
not measurements: the projector's output, the screen and the room are not
known. The doc says how to measure $F$ at the venue.

## Options

1. Darker text (recommended, cheap). Titles and subtitles in a dark ink at
   full opacity; `--chart-ink-muted` darker, to at least 9.2:1. No layout
   change.
2. Data marks to 4.2:1 or more (recommended). The four level colours cannot
   all be dark and still look different by lightness alone. Options:
   a. a darker ramp, from about `#256abf` to `#0d366b`, with the levels
      also told apart by position or label (the pie and the columns
      already label each level);
   b. keep the ramp, and give light marks a dark outline, so that each
      shape survives the flare even when its fill fades;
   c. a ramp across two hues (for example teal to navy), which can keep
      four steps apart with less range in lightness.
   The grey context dots and the ruler to a mid grey of 3:1 or more; the
   highlight orange and aqua to darker steps.
3. Light colour scheme only (`colorSchema: light`), so that the deck never
   shows the dark mode, which has not been checked against room light.
4. Larger text, with the 60 px that 16:10 gave. Needs the screen size and
   the back-row distance to set a floor.

Open questions for the user: the screen size, the room depth, and whether
$F$ can be measured at the venue.

## The user's experience, 2026-11-17

The user has never noticed a contrast problem at the venue. The talks there
are usually PowerPoint text and images on default themes: black or near
black text on white, at about 18:1 or more, which the model above also
expects to hold up. So the experience does not test the light tints, the
grey and the steel-blue titles that fail here. It does suggest that $F$ is
not at the top of the guessed range.

Decision: wait for the user's light-meter readings before the colour
changes (options 1 to 3). The user can visit the venue at any time.

## Level colours on small marks, 2026-11-17

The user: the light blue dots (`--chart-approach-1`) do not differ enough
from the next level (`--chart-approach-2`) on the dot plots. On the pie the
same two colours work, because the wedges are large and touch each other.
The two colours differ by 1.7:1 in luminance. Decide with the theme and the
colours, when the talk is more complete: a 12 px dot needs a larger step
than a wedge, or a second cue (an outline, a shape).

- 2026-11-17: a review found two errors in the arithmetic, copied from the
  STEM talks' doc. The ceiling of a design is $(1.05 + F) / (0.05 + F)$, not
  $1.05 / (0.05 + F)$: 6.0:1 at $F = 0.15$, 3.9:1 at $F = 0.3$, and 3:1 is
  reachable up to $F = 0.45$. The text floor at $F = 0.15$ is 9.0:1 on white,
  not 9.2:1 (option 1 above). `docs/venue.md` is corrected.
- 2026-11-17: the title slide had no background image: seriph's `cover`
  layout loads an Unsplash Source URL, a service that now answers 503. So
  the slide was the layout's dark overlay on white, with white text at about
  3:1. The headmatter now sets `background: ""`, so the title slide is the
  normal ink on the normal surface. The fonts now come from
  `@fontsource/pt-serif`, not from Google.

## The measurement, 2026-11-18

The user measured the room with the calibration deck
(`~/Develop/slidev/calibration`), with phyphox on a Pixel 10 Pro, in daylight.
The readings, in lux, as the user gave them:

- Ambient, projector off: about 150 at first, about 290 at the end
  (daylight). Another reading of 240.
- `W100` (white field) about 800, `K96` (black patch on white) 200.
- `W10` 560 to 670, `K10` 130 to 142 (both at 10 % picture level).
- `gray50` 300 to 600, `gray20` 127 to 162, `red` 255, `green` 400,
  `blue` 130. Blue looked purple.
- Step wedge: 20 differs from black (barely), 16 does not; 251 differs from
  255 (barely).

The phone readings jumped by up to a factor of 2 on one slide, and the
ambient light changed during the visit. So readings from different times do
not agree: `gray20` and `blue` are less than `K96`, which cannot be true at one
time. The grey and colour readings are not used.

**The flare.** A pair read one after the other gives $F = K / (W - K)$,
with no ambient reading:

- `W100` / `K96`: 4.0:1 in the room, $F = 0.33$.
- `W10` / `K10`: 4.5:1 (3.9 to 5.2), $F = 0.28$ (0.24 to 0.34).
- The step wedge, if the visibility threshold is the same at both ends and
  the projector follows the sRGB curve: $F$ = 0.17 to 0.25, with a threshold
  of about 3 %.

Design flare: 0.3.

**A check of the model.** At $F = 0.3$, the model makes the step between the
two light level colours (`#86b6ef`, `#3987e5`) 0.52 of its size on a laptop
($F \approx 0.02$; contrast minus 1). The user saw it at "about half".

**Blue looked purple.** Full blue gives about 7 % of the white's light, and
the room adds about 30 %. In CIELAB against the room's white, `#0000ff` goes
from L\* 36 and chroma 124 to L\* 60 and chroma 69: a pale blue-violet.

## The floors, 2026-11-18

At $F = 0.3$ the ceiling is 3.9:1, so the WCAG floors (4.5:1 for text, and
3:1 for marks) fail every colour, black text too. The user reads black text
in this room. Options for the floors:

1. WCAG floors at the design flare, as before. Every design fails.
2. A floor that is the WCAG floor, but never more than a share of the
   ceiling (chosen). Text 90 %, marks 75 %. The shares are a judgement, not
   a measurement: at $F = 0.3$, text then needs luminance 0.039 or less
   (about `#383838`) and a mark 0.117 or less (about `#5f5f5f`).
3. Floors from the measured visibility threshold (about 3 % for large
   patches) times a margin. This needs a margin for text size and "at a
   glance", which no reading gives yet.

Ranking: 2, 3, 1. Option 1 cannot be met. Option 3 is the most principled
but has no data for its margin. Option 2 holds in a dark room (the WCAG
floor applies) and in this room, and the user's experience (black text is
legible) passes it.

## The level colours, 2026-11-18

In the room, at $F = 0.3$, the steps of the old ramp were CIE76 16.1, 13.1
and 14.2 (on a laptop 27, 17 and 21). A 12 px dot needs more than 27, since 27
failed on the laptop. Provisional floor: 30, until the dots slide of the
calibration deck measures it.

`tools/search-levels.ts` searches sRGB for four colours with luminance at
most 0.10 (a mark, and white text on the colour, pass) and maximises the
smallest difference in the room, over all pairs, among sets that pass the
dataviz validator (`tools/validate_palette.js`, a copy, with
`--pairs all`). With no validator, the best set reaches 39.1 (green beside
crimson, a colour-blind trap). Options:

1. A ramp of one hue, all dark enough for the mark floor. A blue ramp from
   L\* 40 to 10 (luminance 0.113 to 0.011) has steps of 4 to 11 in the room.
   Fails the small-mark rule.
2. A ramp across two hues (for example teal to navy). Not computed: its
   steps fall between those of options 1 and 3.
3. Four hues (chosen): `#006800` green, `#0050c0` blue, `#6800f8` violet,
   `#903058` wine. Smallest difference in the room 32.9 (blue and violet);
   validator: colour-blind 8.0 (target 8), normal vision 15.1 (floor 15).
   The order of the levels is no longer in the colour; the legend and the
   labels give it.
4. Keep colour, add a second cue: a shape for each level on the dot plot.
   Works in any room; needs a change to `DotPlot.vue` and its legend.

Ranking: 3, 4, 2, 1. Option 3 is the only colour-only option that passes;
option 4 is the fallback if the dots slide shows that 33 is not enough. Both
validator margins of option 3 are thin.

Changed in `styles/index.css` (light mode): the four level colours (text on
each is white), `--chart-bar` to the level-2 blue, `--chart-ink-muted`
`#555b61` to `#34373a`, `--chart-rule` `#a9afb5` to `#5a5e62`, the title
colour `#5d8392` to `#2b4a5a`, and the subtitle to full opacity.
`lib/venue.test.ts` now checks the floors. Not changed: dark mode, which is
not checked against the room (`colorSchema` is not set, so the deck follows
the laptop's setting).


## The dots calibration, 2026-11-18

The user looked at the calibration deck's dots slide on a laptop at half
brightness (not at the venue). Two colours of 12 px dots separate at a
glance at CIE76 30 when they differ in lightness, and at 45 when they differ
in hue. So one threshold for $\Delta E$ is not enough: small marks need a
pair to reach the ellipse $(\Delta L^* / 30)^2 + (\Delta_{ab} / 45)^2 \ge 1$,
in the room, where $\Delta_{ab}$ is the difference in $a^*$ and $b^*$.

With this rule, at $F = 0.3$ (1 is the threshold; searches over sRGB, not
checked for colour blindness):

- The four hues chosen above: 1.32 on a laptop, 0.73 in the room. They fail.
- White background, mark floor: the best 2 colours reach 1.90, 3 reach 1.13,
  4 reach 0.96.
- Navy background (`#0f1c33`), mark floor: 2 reach 2.15, 3 reach 1.34, 4
  reach 1.22, but only with neon colours.
- A ramp that is ordered (lightness and chroma both rise with the level)
  reaches a smallest step of $\Delta E$ 2.6 to 7.4 with the mark floor, in
  either mode, in yellow or in blue; 16 to 20 for large areas.

So no colour scheme gives four ordered levels on small marks in this room.
The rule in `lib/venue.ts` is not changed yet: the user is choosing a theme
first.

2026-11-20: the four hues and the small-mark rule are replaced by the shared
theme's ordered blue ramp, which the user chose knowing it is under this
rule, until the venue measurement of small marks
(`../2026-11-20-theme/PLAN.md`).

2026-11-20: the readings of 2026-11-18 (the room and the dots) are now
recorded in the calibration repository, with their results
(`~/Develop/slidev/calibration/runs/` and `docs/results.md`); the deck's
docs cite them there. This task keeps its record as it was.