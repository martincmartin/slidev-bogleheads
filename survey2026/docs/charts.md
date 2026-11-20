# Charts

This doc covers how the deck draws its charts: the components, their inputs,
the colour and size tokens, and the click steps. Read it before you add or
change a chart, a chart component or a chart token. Tasks:
`tasks/2026-11-16-chart-framework/`.

## The rules

- The deck draws its charts with its own Vue components, not a chart library.
  This is not an oversight: each library that the task compared failed one or
  more needs (wrapped labels, one label for each click, theme colours,
  export), or needed work-arounds for them.
- Marks (wedges, bars, links) are SVG or HTML boxes. All text is HTML, so CSS
  wraps it and the theme's font applies.
- A click step is a `v-click` on an element. Do not write code that reads the
  click number or the direction: Slidev's export then gives one page for each
  click with no code from us.
- Colours are the theme's roles (`--palette-*`, `../docs/theme.md`), and
  text sizes are CSS variables (`--chart-*`) in `styles/index.css`. A
  component never writes a colour or a text size as a literal. Single-series
  bars are `--palette-data` (a blue); rulers and leader lines are
  `--palette-neutral` (a grey). A bar whose item has `featured` is
  `--palette-accent`: the item that the headline names in the accent
  (`../docs/theme.md`, "Visual style"). The function that makes a chart's
  items sets `featured` from data, not the slide's markup: the top talks
  (`talkExtremes`, its `featured` count), the discussion formats, the themes
  of a life change (`lifeChange` in `lib/free-text.ts`).
- An entity keeps its colour in every chart. Each approach (a preferred
  level) has its colour on the `Approach` object (`lib/survey.ts`): the
  theme's sequential colour of its level. No text goes on these colours: in
  the venue, no text colour holds the floor on most of them
  (`tasks/2026-11-20-theme/PLAN.md`).
- A component takes its data as props (the types are in `lib/charts.ts`). A
  slide makes the props with a function in `lib/slides.ts`. A number that the
  user tunes for one slide (for example `top`, the number of talks) is in that
  slide's frontmatter.
- A computation of layout (positions, links) is a pure function in
  `lib/charts.ts`, with a test in `lib/charts.test.ts`.
- The components lay out in fixed CSS px on the Slidev canvas (980 px wide;
  its height is in `docs/venue.md`). They do not measure the page, so print
  and export give the same layout as the live slide.

## The components

- `ChartLabel.vue`: a label in two parts, split by `splitLabel`
  (`lib/labels.ts`): the text before the first `" — "` (or else the first
  `": "`) is a bold heading, and the rest is the description. The full text
  shows.
- `PieChart.vue`: a pie with the first wedge at 12 o'clock, clockwise. All
  wedges show at once. Each item's label and percentage have a `v-click`, so
  each click shows one more, in the order of the items. The percentage is
  just outside the rim, and the leader line starts at it. `layoutPie` throws
  if a percentage would run into a label column: the radius and the label
  width leave room for one at 3 or 9 o'clock. Each percentage is rounded on
  its own, so they can add up to 99 % or 101 %: the user's choice, not an
  oversight (the audience knows rounding). Each label is in the left or
  right column, with its heading level with the middle of its wedge's edge,
  and a leader line to the wedge. `layoutPie` moves labels apart when they
  would overlap: its `labelHeight` is the height of the longest label. If you
  change the text sizes, check that labels do not overlap.
- `BarChart.vue`: horizontal bars, one row for each item, with the label on
  the left. Its props and their defaults are in the file. For a question
  where one person can tick several answers, give `total`, the number of
  people. For a value that has no meaning as a number (a mean score), show
  no value and give `ticks`: a ruler under the bars, with a label centred on
  each tick. The slot `ruler-label` fills the cell to its left. To show two groups of bars
  on one scale, use two charts with the same `max` and width: their columns
  line up.
  A slide can set the CSS variables `--chart-bar-label-share`,
  `--chart-bar-track-share`, `--chart-bar-row-gap` and `--chart-bar-height`
  to fit more rows.
- `DotPlot.vue`: rows on one scale (for example one row for each talk),
  with one dot for each series (for example each level group), all on the
  row's line. The ruler is on top, with its labels above its line. Under
  the last row, each series has a direct label (its name and size) joined
  to its dot by a leader, with no legend. `layoutDotLabels`
  (`lib/charts.ts`) places the labels: on up to two lines, moved apart as
  little as it can, with no leader through another label, and it throws if
  they do not fit. The component measures each label in the page, again
  whenever its size changes, because a slide that Slidev has mounted but
  not shown measures 0. The dots of one series are not joined across rows:
  the rows are categories with no order, so a line would show a trend that
  is not there. `revealOrder` (from the slide's frontmatter) shows each
  series, its dots, its label and its leader, on a click of its own, in the
  given order (`clicksFromOrder`). `featuredTalks` (`lib/slides.ts`)
  chooses its talks.
- `PhraseCloud.vue`: short phrases in tilted bubbles that fill the slide,
  shorter phrases larger. On a step from a neighbouring slide they appear
  one after another; on a jump, and in print, the full cloud shows at once
  (`onSlideEnter` gives the slide the viewer came from). It is not a chart:
  it has no scale, and the phrases are quotes chosen by hand.
- `ChartRuler.vue`: the ruler of `BarChart` and `DotPlot`: a
  line with a label centred on each tick. Its labels hang below the line,
  or stand above it (`labels="above"`, for a ruler on top): the line is
  always between the labels and the data. The slot `ruler-label` of either
  chart puts a label to its left, level with the tick labels
  (`.chart-ruler-label` in `styles/index.css`).

## Check a chart

After a change to a chart, export each click and look at every page:
`pnpm export --format png --output <dir>`. Then run `pnpm build` and `pnpm browsers <dir>`: it saves each click in
Chromium, Firefox and WebKit, and lists page errors and outside requests.
Before you look, write what each page must show. The first state of the pie
(no labels) is the one that a stale picture shows most.
