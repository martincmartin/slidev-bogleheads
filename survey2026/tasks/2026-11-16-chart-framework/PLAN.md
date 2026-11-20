# Plan: the chart framework for the survey deck

**Written:** 2026-11-16. **Status:** built on 2026-11-16 (see "Decisions",
at the end). The current rules are in `docs/charts.md` and
`docs/survey-data.md`.

This task chooses how the deck draws its charts and how it gets the chart data
from `survey.csv`. The first chart is the pie chart of the "Which approach to
a Bogleheads talk would you most prefer?" question. Later charts include
horizontal bars and at least one custom chart that is not known yet.

## Files in this task

- `PLAN.md`: this file.
- `evidence/summarize-columns.ts`: prints each CSV column with its counts, and
  the histogram of the "preferred approach" question. It prints no answer
  text.
- `evidence/summarize-columns.out.txt`: its output on 2026-11-16.

The input is `survey.csv` as of 2026-11-16, SHA-256
`dea0583726452854faf9abfc926507d1163301a0d977fff63d9f0966c661ebe3`. This task
does not keep a copy, because the file holds names and email addresses.

## Requirements

From the user:

- R1. Each label shows its full text, at a size that the audience can read,
  and wraps.
- R2. A label does not show its count (for example `[4]`).
- R3. Each click adds one label. The first state is the full pie with no
  labels.
- R4. The colours come from the deck's theme. The theme is not chosen yet.
- R5. The framework draws pies, horizontal bars and custom charts.
- R6. The data comes from `survey.csv`. Other charts need other analyses of
  the same file.

From the Slidev practices (`slidev-practices` skill) and the data:

- R7. An export has one page for each click, and each page matches the live
  slide at that click.
- R8. The deck works offline.
- R9. The deck never ships the raw CSV. It has a `Name` and an `Email` column
  (9 answers each) and 5 free-text columns.
- R10. The answers of an ordinal question keep their declared order
  (Foundational to Advanced). The CSV gives them in a different order (first
  seen: 11, 10, 23, 4).

## Evidence

- Mermaid's pie (`node_modules/mermaid/dist/chunks/mermaid.core/pieDiagram-*.mjs`,
  Mermaid 12.3.0) writes each legend entry as one SVG `text` line. It then
  sets the `viewBox` to the width of the widest line. A 150-character label
  makes a drawing of approximately 1,300 px, and Slidev scales it down to its
  980 px canvas. A larger font makes the legend wider, so the scale cancels
  it. This is why the labels are too small.
- Mermaid keeps the slice order of the source (`d3pie().sort(null)`).
- The CSV has 48 rows and 39 columns (`evidence/summarize-columns.out.txt`).
  The histogram is 4, 11, 23, 10, the same as the numbers in `slides.md`.
- Charts that the data will probably need:
  - 25 "How interested are you in attending each of these talks?" columns,
    each with four levels (Definitely, Probably, Might, Unlikely to attend).
    A diverging stacked bar chart, or bars sorted by interest, suits them.
  - One multi-select column ("Format: How would you prefer our meetings to be
    structured?", 13 distinct combinations). Bars of each option suit it.
  - Several single-choice columns with 2 to 4 answers.

## Options for the drawing

The bundle sizes are approximate, from memory, and not measured.

### A. Mermaid (the current choice)

- Pro: no code. The colours are settable (`themeVariables`, `pie1` to
  `pie12`).
- Con: no wrapping (fails R1). Each click needs CSS on the SVG that Mermaid
  makes (R3 is fragile). No pie-style custom chart and no horizontal bar
  with long labels (fails R5).

### B. Chart.js with vue-chartjs (approximately 70 KB gzip)

- Pro: common, small, with animations.
- Con: it draws on a canvas. Canvas text does not wrap with CSS: we must
  split the lines in code (R1). Slidev scales its canvas with a CSS
  transform, so canvas text becomes blurred on a large screen. Its mount
  animation can show in an export (R7) unless print mode turns it off.
  Colours are JavaScript values: to follow the theme, we must read the CSS
  variables and draw again (R4). A custom chart is a plugin against its
  internal API.

### C. ECharts with vue-echarts (approximately 150 KB gzip with only pie and bar)

- Pro: labels can wrap to a width (`overflow: 'break'`). It draws label
  lines. It has an SVG renderer, so no blur. It has many chart types.
- Con: the largest option. Its text is not CSS text, so its type and spacing
  do not follow the theme. Colours are JavaScript values (R4). A click step
  is a `setOption` call. Its mount animation must be turned off for print
  (R7). A custom chart is its `custom` series, with its own API.

### D. Vega-Lite (approximately 300 KB gzip)

- Pro: declarative.
- Con: wrapping needs line arrays (R1). A click step is a signal that we
  must set from Slidev (R3). Large.

### E. Vue-native SVG libraries (Unovis, vue-data-ui)

- Not evaluated in depth. Unovis takes its colours from CSS variables, which
  is good for R4. Neither one is known to give wrapped HTML labels with a
  `v-click` on each.

### F. Our own Vue components (recommended)

SVG for the marks (wedges, bars), HTML for all text, `v-click` for the steps,
and CSS variables for the colours. If a chart needs scales or layouts, add
the D3 module that gives them (`d3-scale`, `d3-shape`) as a direct
dependency. D3 is a set of tools, not a chart library: it does not own the
text, the steps or the colours.

- Pro: it meets R1 to R5 with the platform's own tools. CSS wraps the text.
  `v-click` gives the steps, and Slidev's export already makes one page for
  each `v-click` (R7) with no code from us. `fill: var(--chart-1, <hex>)`
  follows the theme and dark mode with no JavaScript (R4). The `stem` repo
  uses the same method for its drawings
  (`stem/docs/illustrations.md`, "The page's theme paints the drawing"). A
  custom chart is one more component made of the same parts. The size is a
  few KB, and it needs no new dependency for the pie and the bars.
- Con: we write and keep the code: approximately 100 lines for the pie and
  100 for the bars. We place the labels. With 4 slices in a fixed canvas
  (980 by 552 px), a fixed two-column layout is enough.

### Ranking of the drawing options

1. F (own components): the only option that meets every requirement with no
   work-around. A custom chart uses the same parts.
2. C (ECharts): the best library. Each of R1, R3, R4 and R7 needs
   configuration, and its text does not follow the theme's CSS.
3. B (Chart.js): the canvas works against R1 and sharp text.
4. D (Vega-Lite) and A (Mermaid): each fails R1 or R3, or needs work-arounds
   for both.
5. E: not evaluated. Look at it again only if F becomes too much code.

## Options for the data

### P1. Import the CSV into the page and count in the browser

- Con: the built deck then contains every name, email address and free-text
  answer (fails R9). Rejected.

### P2. A Vite plugin counts at build time

- Pro: no stored result. The deck reloads when the CSV changes.
- Con: every build needs the CSV. A build on a host (the template has
  `netlify.toml` and `vercel.json`) then needs the CSV in the repository.

### P3. A script writes a summary JSON, and the deck imports it (recommended)

`scripts/summarize.ts` reads `survey.csv` and writes `data/summary.json`. The
JSON holds counts only, for the questions that the charts use, in each
question's declared answer order (R10). A slide imports the JSON in its
`<script setup>` and gives one question's counts to a chart component.

- Pro: the JSON is the privacy boundary. A person can read it and see that it
  holds no personal data. The deck builds without the CSV, so the CSV can
  stay out of git. The analysis is pure functions that a test can call.
- Con: the JSON is a stored result. After a change to the CSV, run the script
  again. A `--check` mode fails when the JSON is out of date.

### Ranking of the data options

1. P3: it meets R9 also when the deck builds on a host.
2. P2: simpler, if the CSV may be in the repository and on the build host.
3. P1: fails R9.

## Design of option F with P3

- `scripts/summarize.ts`: the analyses, as pure functions (a count for a
  single-choice question, counts for each level of a set of Likert questions,
  counts for each option of a multi-select question). It parses the CSV with
  `d3-dsv`, which handles quoted fields with commas and line breaks. Add it
  as a direct dependency (it is now only a dependency of Mermaid).
- `components/PieChart.vue` and later `components/BarChart.vue`: each takes
  a list of `{ label, count }` and draws it. The chart text is HTML.
- A label with ` — ` shows the part before it as a bold heading and the part
  after it as the description. It keeps the full text (R1).
- The pie: the wedges show from the first state. Each label has a `v-click`
  (R3). Two columns of labels, left and right of the pie, each beside its
  wedge. At 18 px, a 150-character label is approximately 4 lines in a
  320 px column. Two labels on each side need approximately 250 px of
  height.
- Colours: `--chart-1` to `--chart-N` in one stylesheet, each with a fallback
  hex. The theme sets them later (R4). An ordinal question can use a
  sequential palette (one hue, light to dark), because it shows the order.

## Options for the language of the summary script

The script runs in Node, not in the browser: before `dev`, `build` and
`export`. The input is 44 KB (48 rows, 39 columns). In TypeScript the script
takes 0.07 s, so speed does not decide the language.

The criteria, from the most to the least important:

- C1. The script and the deck share one declaration of the form (answer
  order, short names, scores), so each fact is in one place.
- C2. No second runtime or toolchain. The deck already needs Node and pnpm.
- C3. Analysis tools: counts and groups now; statistics perhaps later (for
  example an interval for a group of 4 respondents).
- C4. A future reader knows it.

### TypeScript (recommended)

- C1: yes. The script and the deck import `lib/survey-form.ts`, and the deck
  gets the `Summary` type.
- C2: yes. Node runs `.ts` files with no build step. The CSV parser
  (`d3-dsv`) was already in the dependency tree.
- C3: enough for counts and groups. No data frames and no statistics
  library.
- C4: the same language as the deck's components.

### Python (pandas, or the `csv` module)

- C1: no. The form must be in a data file (JSON or YAML) that both read, or
  in two places.
- C2: no. It adds Python, `uv`, `pyproject.toml` and a second lint and test
  setup.
- C3: strong (pandas, SciPy).
- C4: well known.

### DuckDB (SQL on the CSV)

- C1: no. C2: no, it adds a binary. C3: good for groups and counts. C4: SQL is
  well known, but a SQL step in a deck is unusual.

### R

- C1: no. C2: no, and the heaviest toolchain. C3: the strongest for
  statistics and Likert data. C4: less known to a typical maintainer.

### Rust

- C1: no. C2: no (`cargo`, a compile step). C3: weak for ad hoc analysis
  (Polars exists, but each analysis is more code). C4: verbose for this job.
  Its speed gives nothing at 48 rows.

### Ranking of the languages

1. TypeScript: the only one that meets C1 and C2.
2. Python: the best analysis tools of the rest, and well known.
3. DuckDB: compact for counts, but a second tool with no shared declaration.
4. R: the best statistics, but the heaviest toolchain.
5. Rust: no gain for this size of data.

If an analysis later needs statistics, a Python or R script can write its own
JSON of numbers. The deck's side (a JSON of numbers) does not change.

## Decisions

The user decided these on 2026-11-16:

- Drawing: option F, our own Vue components.
- Data: P3. `survey.csv` stays out of git. `data/summary.json` (counts only)
  is in git. Netlify and Vercel are out of scope. The targets are a PDF and
  static HTML, for example on GitHub Pages. The repository is probably not
  public, but it can become public.
- Language of the script: TypeScript (recommended above; the user asked for
  the comparison).
- The "preferred approach" question gets two slides: a pie, then bars.
- Interest: one slide of the top talks by mean score over everyone, with the
  full topic. Then one slide with the top talks for each approach, in four
  columns of short names, with a curve that links the same talk in
  neighbouring columns. Every entry shows its name, so that each column reads
  on its own. The number of talks is the slide's `top` frontmatter (5 now).
- Score: no answer and "Unlikely to attend" are 0, then 1 for each level up.

## What was built, and how it differs from the design above

- The form declaration is `lib/survey-form.ts`, not part of the script, so
  that the deck reads it too.
- `data/summary.json` holds, for each talk, the counts of each level for each
  approach. The deck computes the scores, so a change to the scoring needs no
  new summary.
- The pie's labels are not in fixed slots. Each heading is level with the
  middle of its wedge's edge, and `stackLabels` moves labels apart. The first
  version used fixed slots: its leader lines were long and steep. Each label
  first had a colour swatch on a line of its own. The leader line already
  shows the wedge, so the swatch was removed.
- The links of `RankColumns` are one neutral colour. With 5 linked talks, a
  colour for each talk is possible, but it would compete with the approach
  colours.
- Checks: `pnpm validate` (summary up to date, `tsc`, 18 unit tests, build).
  Every click exported as PNG in light and dark mode and inspected. The build
  holds no email address and no free-text column title. Only Chromium was
  tested. Firefox and WebKit were not installed.

## Later changes

- 2026-11-17: the user kept the pie of the preferred level and removed
  the bar chart of the same data. `BarChart` lost its `revealOrder`, which
  only that slide used.
- 2026-11-17: `RankColumns` and its slide are removed. Ranks hid how close
  the scores are: Foundational's places 3 to 5 were a tie of seven talks,
  chosen by the tie-break. The dot plot shows the same question with the
  scores. See `tasks/2026-11-17-level-differences/PLAN.md`.
- 2026-11-17: the user asked for these changes, and they are made.
  - The pie shows each wedge's percentage, with the label's click. It is
    inside the wedge if its text fits, else just outside the rim.
  - The preferred-level bars show percentages.
  - The talks slide shows no scores. It shows the 5 best and the 5 worst
    talks, with a ruler (Unlikely, Might, Probably, Definitely) between
    them.
  - `topTalks` became `rankTalks`, which ranks all the talks.
  - The rank columns show no scores. The boxes keep one width: the user
    judged that a width from the score would confuse more than it shows.
  - `scripts/browsers.ts` steps through the build in Chromium, Firefox and
    WebKit, with outside requests blocked.
- 2026-11-17: `survey.csv` was updated (51 respondents), SHA-256
  `c1c11718994a10e7f85a2c9fc78364ac2a3b549e447b47680e3335eb00b47624`. The
  evidence above is from the earlier file.
- 2026-11-17: `survey.csv` was updated again (52 respondents), SHA-256
  `4ea59e4970420bdc44cb26b0ae675240e5dc410c138989af3ec4cb37314cee24`.
- 2026-11-17: `survey.csv` was updated again (53 respondents), SHA-256
  `52a3dad4ffe980fe7e5f91dcfa943a7e4aa4c58980b064f4d18300bfc0302418`.
- 2026-11-17: after a review, `pnpm validate` also runs Prettier, `vue-tsc`
  on the components and typescript-eslint's strict type-checked rules. Both
  tools need the TypeScript 6 API, so `typescript` is an alias of
  `@typescript/typescript6`, and `@typescript/native` (TypeScript 7) gives
  `tsc`. The fonts are bundled (`@fontsource/pt-serif`), so the deck makes
  no outside request; `pnpm browsers` passes in all three engines.
- 2026-11-17: a simplicity review removed what no slide uses: `StripPlot`
  and its swarm layout (with the backup slide), `BarItem.color` and
  BarChart's `digits`, the "all at once" reveal order of `DotPlot` (its
  `revealOrder` is now required), `@slidev/theme-default`, and the cloud
  slide's `layout: center` (`PhraseCloud` centres itself; the page is
  pixel-identical). `scaleFraction` holds the value-to-position rule of
  BarChart, DotPlot and ChartRuler, and `layoutPie` returns each value's
  text. Every exported click was pixel-identical before and after.
- 2026-11-17: a code review of the whole repository. `summarize.ts` errors
  name the response and the column, not the cell text (a rule in
  `docs/survey-data.md`); it requires the approach column, and sorts the
  format sets by code unit, not `localeCompare`, so the JSON is the same on
  every machine (byte-identical here). `.gitignore` ignores every `*.csv`,
  so a fresh export under its download name is ignored too. `pnpm browsers`
  waits for animations (the cloud's screenshot was half drawn), stops with
  a message if there is no build, and survives a bad request.
  `scalePercent` replaces two copies of a helper, and the cloud's font
  sizes are tokens. Every exported click is pixel-identical.
- 2026-11-17: a simplify review. `pnpm validate` runs its steps at the same
  time (5.4 s to 2.9 s), and `pnpm browsers` runs the three engines at the
  same time and waits for the URL and the animations, not a fixed 800 ms
  (80 s to 10 s); its 78 screenshots are pixel-identical to the run before.
  Shared helpers replace copies (`sumCounts`, `formatOptionShare`,
  `approachName`, `updateSummary`, `.chart-note`, `.disc-list`). Every
  exported click is pixel-identical, `data/summary.json` is byte-identical,
  and the level test's output is byte-identical.

2026-11-20: the colours are now the shared theme's roles (`--palette-*`), not
`--chart-*` tokens, and the deck has no dark mode. The pie's percentages are
always outside the rim, and the approaches have no text colour: in the venue,
no text colour holds the floor on most of the new level colours
(`../2026-11-20-theme/PLAN.md`).
