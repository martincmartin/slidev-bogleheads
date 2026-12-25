# Theme

The shared theme of the Bogleheads talks: the visual style (headlines,
layout), the colour roles and the rule for using them, the criteria for
choosing a colour and where each comes from, and the fonts. Read this before
you write a slide's headline or lay out a slide, use a colour or a font in a
talk, or change or choose a theme colour. Tasks: `../tasks/2026-11-18-theme/`
(the choice of style, colours and fonts: options, room numbers, reasons) and
`../survey2026/tasks/2026-11-20-theme/` (the first talk in the theme, and the
roles that the room added: muted, neutral, panel).

## Visual style

- The headline is the takeaway: a sentence, in sentence case, with no full
  stop, about eight words or fewer ("Most want depth beyond the basics"). A
  slide with no takeaway, such as a summary, has a label ("What we heard").
  The headlines in the theme task's deck end with a full stop: the user
  rejected that, 2026-11-20.
- One idea per slide: one chart, one number, or at most three short lines.
  No bullets by default.
- One accent, for the point only. Everything else is ink and neutrals.
  Direct labels, not legend boxes.
- On most slides, the headline's key word or phrase is in the accent
  (`<span class="accent">`). If the chart features something, the word names
  it, and the chart gives it the same accent: the word is the chart's
  legend ("Many other ideas are about life changes", with the bars of those
  ideas in the accent). A slide with no takeaway, or with a large number in the
  accent, has none in its headline.
- No logos, footers or slide numbers. Left-aligned, with wide margins.
- The cover: a small uppercase kicker (the group, the occasion), and a large
  headline under it, left-aligned (`survey2026/styles/index.css`,
  `.kicker`).
- Illustrations: flat, two colours (ink and the accent). No stock photos or
  clip art.

## The colour rule

A talk names a colour only by its role, as `var(--palette-<role>)`. It never
writes a colour value (`#rrggbb`, a colour name, `rgb()`). Then a change of
theme colour is a change in one place, and every talk follows it.

The values are in `../theme/palette.css`, one `:root` rule. A talk imports it
from its own `styles/index.css` (`@import '../../theme/palette.css'`), and
lets its dev server serve that directory (`server.fs.allow` in the talk's
`vite.config.ts`; `survey2026` shows how). The theme is light only: a talk
sets `colorSchema: light`.

## The roles

- `--palette-background`: the slide field (the paper).
- `--palette-ink`: body text and headings. A dark navy, not black: more
  engaging than black on cream, and still at the text floor. It looks navy
  on a laptop or in a dim room, and near black in the lit room.
- `--palette-muted`: secondary text (captions, notes, descriptions). In a
  lit room it must still hold the text floor, so it is the ink: make text
  less important by size, weight or position, not by a lighter colour.
- `--palette-neutral`: chart lines (axes, rulers, leader lines). Not for
  data: a grey bar looks dead.
- `--palette-data`: data with no order, such as the bars of a single-series
  chart. Blue is the colour of data graphics (bars, dots, lines,
  illustrations), so it is one of the sequential blues. Text is not a
  graphic: the navy ink does not conflict with it.
- `--palette-panel`: a fill that separates an area, such as a bubble or a
  gridline. It has no floor.
- `--palette-accent`: the one emphasised thing on a slide: a large number, a
  word in a headline, and the items of a chart that the word names. It is
  under the large-text floor in a lit room by choice, so use it only for
  large text and large areas (a bar). On a chart that features items, give
  them the accent and everything else the data colour.
- `--palette-sequential-1` to `--palette-sequential-4`: an ordered scale,
  from least (1) to most (4), as on a heatmap: the levels of a pie or a dot
  plot. Use them only for an order, not for categories that have no order.
  Put no text on them.

The names follow the STEM talks' house theme
(`~/Develop/slidev/stem/main/docs/theme.md`, "The roles"), so that one name
has one job in all the talks. A new role takes the STEM name when the job is
the same (`panel`); `neutral`, `data` and `sequential` have no STEM
equivalent.

## How the colours are chosen

The criteria that a colour of the theme must meet, by kind, each with its
source. Measured: a reading in a venue. Model: a calculation from the
readings. Judgement: a value chosen where no reading decides it. Preference:
the user's taste, or what a colour means to the audience. The search scripts
that apply the criteria are in `../tasks/2026-11-18-theme/search/` and
`deck/scripts/colours.ts` there; the dated entries of that task's `PLAN.md`
give the case behind each rule.

### Measured

The venue's room light, the rule for small marks and the step wedge are in
`~/Develop/slidev/calibration/docs/results.md`. The rule for small marks was
measured on a laptop, not yet in a venue.

### Model

- Room light adds to each colour in linear light. Contrast is WCAG
  contrast with that light added (`../survey2026/docs/venue.md`, "Room
  light", from the STEM talks' `docs/legibility.md`). Separation is the
  small-mark rule, in CIELAB, with the same light added.
- The design flare is a judgement within the venue's measured range, near
  its top, because daylight changes during a meeting (`DESIGN_FLARE`,
  `../survey2026/lib/venue.ts`).

### Floors (judgement)

`../survey2026/docs/venue.md`, "The floors", gives the floors and their
check; they hold for every talk in this venue.

- Text, large text and data marks: the WCAG floor, but never more than a
  share of the best contrast that the room allows. The shares are a
  judgement.
- The levels of an ordered scale, and the data colour of bars: `LEVEL_FLOOR`
  against the background. The value is between a level that the user found
  too faint and a dot that the user saw clearly.
- The accent has no floor: in the venue, no colour both holds the
  large-text floor and looks different from the ink.
- A panel has no floor.

### Separation (model)

- An ordered scale: the weakest pair of any two levels in the room, not only
  neighbours, because a dot plot puts any two side by side. This is the
  score that the ramp searches make as large as they can.
- Large areas (pie wedges): the step between neighbouring levels. A step of
  16 separated on the survey's pie.
- The accent: its balance (its contrast as a share of 3:1, and its
  separation from the ink, which pull against each other), and its
  separation from the nearest level, so that it can mark one item on a
  chart.
- Colour blindness: the same scores for simulated deuteranopia and
  protanopia.

### An ordered scale reads as one colour (judgement, from what viewers saw)

A heatmap must look like one colour that grows stronger, not like several
colours. Each rule comes from a ramp that a viewer saw as several colours:

- Lightness falls at each step, in near-even steps (each step 0.75 to 1.25
  of the mean step).
- Hue moves one way only, by 8 degrees or less per step. A step of 30
  degrees read as a new colour, and a ramp that went yellow, orange, yellow
  broke the order.
- Chroma changes by 20 or less per step. It need not rise at each step: a
  peak at the middle level does not break the sweep.
- No change of colour name along the ramp: yellow or orange that darkens to
  olive or brown does not read as one colour.
- The dark end keeps its colour on a small dot: CIELAB L\* 34 or more and
  chroma 40 or more. Darker or greyer, it reads as black.
- The first level is a pale tint of the ramp's colour, not a grey.

### Preference

- Less saturated colours: the source of the chroma caps in the searches.
  No neon.
- Blue is the colour of data graphics (bars, dots, lines, illustrations);
  amber is the point.
- No purple, lavender, violet or plum (look); no red, crimson or cerise
  (loss or warning, in a finance talk); no gold (cheesy in a finance
  talk); no green (odd in a finance talk); no grey for data (dead).
- The ink is a navy that stays subtle.

Green, yellow, orange, purple and magenta ramps separate better in the
venue than the blue one. That is not an oversight: each fails a preference,
the one-colour rules above, or the accent (an orange ramp leaves the amber
accent nothing to mark). The next best are red and then orange, each with a
blue accent. A dark background does not help: on navy every hue
separates worse than on paper. The ten hues that were compared, on paper and
on navy, and why each was rejected:
`../tasks/2026-11-18-theme/PLAN.md`, the 2026-11-20 entry "why a ramp in
each of ten hues was rejected".

## The fonts

Source Serif 4 at weight 600 for headings and large numbers; Inter at 400
(and its italic) and 600 for everything else. A talk loads each weight and
style that it uses from Fontsource, so that it works offline (see
`survey2026/styles/index.css`).
