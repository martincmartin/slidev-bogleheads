# Venue

This doc covers the room and the projector that the deck is shown with, and
what they require of the slides: the aspect ratio, the measured room light,
the floor that each colour must hold and its check, and the placeholder
theme. Read it before you change the aspect ratio, a colour, a text size,
the colour scheme or the theme. Tasks:
`tasks/2026-11-17-venue/`.

## The venue

The current venue, as an example of what the rules below serve: the Boston
Bogleheads meet in a public library meeting room, at 10:30 on a Saturday.
The lights are on, and the windows are not shaded, but direct sun does not
come in. The projector is a Panasonic PT-RZ570, 1920 × 1200 (16:10).

The room light was measured on 2026-11-18 with the calibration deck
(`~/Develop/slidev/calibration`; how to measure is in its
`docs/measuring.md`). The readings and their analysis are in the task. The
screen size and the distance to the back row are not known yet.

## Aspect ratio

The headmatter of `slides.md` sets `aspectRatio` to the projector's ratio.
At 16:10 the canvas is 980 × 612.5 CSS px. The chart components lay out in
CSS px on this canvas (`docs/charts.md`).

## Room light

Room light lands on the screen and adds to each pixel, in linear light, a
flare $F$ in units of the projector's white. The contrast of two colours of
relative luminance $L_1 > L_2$ is then

$$\frac{L_1 + 0.05 + F}{L_2 + 0.05 + F}$$

So the room puts a ceiling on any design, the contrast of black on white:
$(1.05 + F) / (0.05 + F)$, for example 6.0:1 at $F = 0.15$ and 3.9:1 at
$F = 0.3$. The model comes from the STEM talks' `docs/legibility.md`
(`~/Develop/slidev/stem`).

The design flare is the measured flare of the venue: `DESIGN_FLARE` in
`lib/venue.ts`. The pairs of readings gave $F$ from 0.24 to 0.34, and the
daylight changed during the visit (see the task).

## The floors

Each colour has a role, and each role has a floor: the contrast that the
colour must reach, at the design flare, on what it is seen on. The floor is
the WCAG floor, but never more than a share of the ceiling:

$$\text{floor} = \min(\text{WCAG floor},\ \text{share} \times \text{ceiling})$$

- Text: WCAG 4.5:1, share 90 %.
- Large text (24 px, or bold 18.7 px): WCAG 3:1, share 90 %.
- A mark that carries data (a wedge, a bar, a dot, a ruler): WCAG 3:1,
  share 75 %.
- A colour that only separates areas (a box background): no floor.

The WCAG floors alone do not fit a lit room: above $F = 0.24$, even black
text on white is under 4.5:1, and the audience still reads it. In a dark
room, the share of the ceiling is far above the WCAG floor, so the WCAG
floor applies.

So, in this room, text is near black, and a lighter grey is not a way to
make text less important: use size, weight or position. A data mark is
mid-dark or darker.

**Small marks.** The colours of marks that a viewer must tell apart at a
glance (the dots of a dot plot) differ by at least `SMALL_MARK_DELTA_E` in
the room: CIE76, with the flare added in linear light, against the room's
white. The value is provisional: two level colours 27 apart (on a laptop)
did not separate at a glance. The calibration deck's dots slide measures it
at the venue. This rule rules out a ramp of one hue for the four levels: in
this room, no ramp keeps four levels that far apart (see the task). Large
touching areas (the wedges of a pie) separate with much less.

**The check.** `lib/venue.test.ts` (part of `pnpm test`) reads the
light-mode colours in `styles/index.css`, and checks each against its floor
and the level colours against each other. To use a colour in a new place,
add the use to its list.

The dark-mode colours are not checked against the room.

## Theme

The headmatter's theme (`slides.md`) is a placeholder. A theme for the deck
must give colours that pass the check. `styles/index.css` sets the seriph
theme's title colour (`--slidev-theme-primary`) and draws the subtitle at
full opacity, because the theme's defaults are under the floors.
