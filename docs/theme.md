# Theme

The shared theme of the Bogleheads talks: the visual style (headlines,
layout), the colour roles and the rule for using them, and the fonts. Read
this before you write a slide's headline or lay out a slide, use a colour or
a font in a talk, or change the theme. Tasks: `../tasks/2026-11-18-theme/`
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
  legend ("Taxes and open discussion top the list", with those two bars in
  the accent). A slide with no takeaway, or with a large number in the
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

## The fonts

Source Serif 4 at weight 600 for headings and large numbers; Inter at 400
(and its italic) and 600 for everything else. A talk loads each weight and
style that it uses from Fontsource, so that it works offline (see
`survey2026/styles/index.css`).
