# Plan: make the deck work at the Boston Bogleheads venue

Status: 16:10 done. The room-light changes are proposed, for the user to
decide.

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
