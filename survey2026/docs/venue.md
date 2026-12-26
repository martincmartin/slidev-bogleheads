# Venue

This doc covers the room and the projector that the deck is shown with, and what
they require of the slides: the aspect ratio, the measured room light, the floor
that each colour must hold and its check, and how the deck uses the shared
theme. Read it before you change the aspect ratio, a colour, a text size, the
colour scheme or the theme. Tasks: `tasks/2026-11-17-venue/`,
`tasks/2026-11-20-theme/`.

## The venue

The deck is for the Boston Bogleheads venue. What the venue is, and what was
measured there (the projector, the room light, the step wedge), is in the
calibration repository: `~/Develop/slidev/calibration/docs/results.md`, "Boston
Bogleheads venue", with the runs that it cites. This doc holds the deck's
decisions that use those results, and cites them; it does not copy them.

## Aspect ratio

The headmatter of `slides.md` sets `aspectRatio` to the ratio of the venue's
projector. At 16:10 the canvas is 980 × 612.5 CSS px. The chart components lay
out in CSS px on this canvas (`docs/charts.md`).

## Room light

Room light lands on the screen and adds to each pixel, in linear light, a flare
$F$ in units of the projector's white. The contrast of two colours of relative
luminance $L_1 > L_2$ is then

$$\frac{L_1 + 0.05 + F}{L_2 + 0.05 + F}$$

So the room puts a ceiling on any design, the contrast of black on white:
$(1.05 + F) / (0.05 + F)$, for example 6.0:1 at $F = 0.15$ and 3.9:1 at $F =
0.3$. The model comes from the STEM talks' `docs/legibility.md`
(`~/Develop/slidev/stem`).

The design flare, `DESIGN_FLARE` in `lib/venue.ts`, is a choice within the
venue's measured range of $F$ (`~/Develop/slidev/calibration/docs/results.md`):
near its top, since daylight changes during a meeting.

## The floors

Each colour has a role, and each role has a floor: the contrast that the colour
must reach, at the design flare, on what it is seen on. The floor is the WCAG
floor, but never more than a share of the ceiling:

$$\text{floor} = \min(\text{WCAG floor},\ \text{share} \times \text{ceiling})$$

- Text: WCAG 4.5:1, share 90 %.
- Large text (24 px, or bold 18.7 px): WCAG 3:1, share 90 %.
- A mark that carries data (a wedge, a bar, a dot, a ruler): WCAG 3:1, share 75
  %.
- A colour that only separates areas (a box background): no floor.

The WCAG floors alone do not fit a lit room: above $F = 0.24$, even black text
on white is under 4.5:1, and the audience still reads it. In a dark room, the
share of the ceiling is far above the WCAG floor, so the WCAG floor applies.

So, in this room, text is near black (the theme's ink is a navy that looks near
black here), and a lighter colour is not a way to make text less important: use
size, weight or position. A data mark is mid-dark or darker.

**The levels of an ordered scale** (the four preferred levels, on the pie and
the dot plot) are the theme's sequential colours. They do not hold the mark
floor: each must be 1.3:1 or more against the background (`LEVEL_FLOOR`), and
darker than the level before. In this room four levels of one colour family
cannot be told apart at a glance as small dots; the user chose this ramp with
that known, until small marks are measured in the venue
(`../tasks/2026-11-18-theme/PLAN.md`, 2026-11-20; the rule for small marks:
`~/Develop/slidev/calibration/docs/results.md`, "Small marks"). Large touching
areas (the wedges of a pie) separate with much less.

**The accent** (amber) is under the large-text floor by choice: in this room no
colour both holds it and looks different from the ink (the same task). Use it
only for large text, such as a large number or a word in a headline, and as the
fill of a large area, such as a featured bar, which the check holds to
`LEVEL_FLOOR`, as it does the data colour.

**The check.** `lib/venue.test.ts` (part of `pnpm test`) reads the theme's
colours in `../theme/palette.css`, and checks each against its floor, and the
levels and the data colour (bars, large areas like wedges) against
`LEVEL_FLOOR`, and the levels' order. To use a colour in a new place, add the
use to its list.

## Theme

The deck uses the shared theme of the Bogleheads talks (`../docs/theme.md`): the
paper, the colour roles and the fonts. Its colours come from
`../theme/palette.css`, which `styles/index.css` imports; the deck names a
colour only by its role (`--palette-*`). The theme is light only, so the
headmatter sets `colorSchema: light`.

The headmatter's Slidev theme, seriph, gives only the layouts.
`styles/index.css` sets its title colour (`--slidev-theme-primary`) to the ink,
its headings to the theme's serif, and draws its subtitle at full opacity,
because seriph's defaults are under the floors.

The closing slide is the one exception to the theme's fonts: its one word,
"fin", is in Cormorant Garamond light italic, like the last frame of a French
art film. The user asked for it. Its thin strokes need a very large size, so do
not use this font for other text.
