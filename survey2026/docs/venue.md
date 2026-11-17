# Venue

This doc covers the room and the projector that the deck is shown with, and
what they require of the slides: the aspect ratio, the room light, the
contrast that each colour needs, and the placeholder theme. Read it before
you change the aspect ratio, a colour, a text size, the colour scheme or the
theme. Tasks:
`tasks/2026-11-17-venue/`.

## The venue

The current venue, as an example of what the rules below serve: the Boston
Bogleheads meet in a public library meeting room, at 10:30 on a Saturday.
The lights are on, and the windows are not shaded, but direct sun does not
come in. The projector is a Panasonic PT-RZ570, 1920 × 1200 (16:10).

The screen size and the distance to the back row are not known yet.

## Aspect ratio

The headmatter of `slides.md` sets `aspectRatio` to the projector's ratio.
At 16:10 the canvas is 980 × 612.5 CSS px. The chart components lay out in
CSS px on this canvas (`docs/charts.md`).

## Room light

Room light lands on the screen and adds to each pixel, in linear light, a
flare $F$ in units of the projector's white. The contrast of a colour of
relative luminance $L$ on a white background is then

$$\frac{1.05 + F}{L + 0.05 + F}$$

So the room puts a ceiling on any design, the contrast of black ($L = 0$):
$(1.05 + F) / (0.05 + F)$, for example 6.0:1 at $F = 0.15$ and 3.9:1 at
$F = 0.3$. No design reaches 3:1 above $F = 0.45$. The model and the name
$F_{max}$ come from the STEM talks' `docs/legibility.md`
(`~/Develop/slidev/stem`).

$F_{max}$ of a colour is the flare at which it falls through its floor: 4.5:1
for text, 3:1 for a mark that carries data (a wedge, a bar, a dot, a line).
A colour that only separates areas (a box background) has no floor.

The rule: each text colour and each data mark has $F_{max}$ at least the
design flare. Until the room is measured, the design flare is 0.15, an
assumption for a lit room with daylight (see the task). At 0.15, text needs
at least 9.0:1 on white, and a data mark at least 4.2:1.

The current colours do not all meet these floors yet: among others, the
slide titles, the subtitles, `--chart-ink-muted`, `--chart-bar` and the two
lighter approach colours fail. The fix waits for the measurement (see the
task). Check a colour against the floors before you use it in a new place.

To measure $F$ at the venue: with a phone light meter held at the screen,
read the light with the projector showing black ($E_b$) and white ($E_w$).
Then $F = E_b / (E_w - E_b)$.

## Theme

The headmatter's theme (`slides.md`) is a placeholder. The deck gets its own
theme after the room light is measured: its text and data colours must meet
the floors above at the measured flare. Until then, keep changes to the
theme small.
