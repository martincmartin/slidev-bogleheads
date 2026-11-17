# Bogleheads survey 2026 deck

A Slidev deck that shows the results of the Boston Bogleheads 2026 member
survey. The slides are in `slides.md`. The targets are a PDF and a static
HTML build, for example on GitHub Pages.

## Read before you act

- Before you read, copy, import or analyse `survey.csv`, add a file that
  holds survey data, or add an analysis for a chart: `docs/survey-data.md`.
- Before you add or change a chart, a chart component or a chart token:
  `docs/charts.md`.
- Before you change the aspect ratio, a colour, a text size, the colour
  scheme or the theme: `docs/venue.md`.
- Before you edit slides, a component or a style: the `slidev-practices`
  skill.
- Before you write or review TypeScript: the `typescript-practices` skill.

## Slides

- A slide's narration goes in its speaker notes: the slide's last HTML
  comment, with a `[click]` marker before the text of each click.

## Commands

- The package manager is pnpm.
- `pnpm validate`: the check to run before a commit. It checks that
  `data/summary.json` is up to date (if `survey.csv` is there), type-checks,
  runs the tests and builds the deck.
- `pnpm summarize`: writes `data/summary.json` from `survey.csv`.
- `pnpm export`: a PDF with one page for each click, to check each click.
- `pnpm pdf`: the handout, `survey2026.pdf`: one page for each slide, at its
  last click, without hidden slides. This is complete because each click in
  this deck only adds to its slide. If a click changes or removes something,
  use `pnpm export`.
- `pnpm level-differences`: tests whether the preferred-level groups want
  different talks, or the same talks. Aggregates only.
- `pnpm browsers <dir>`: after `pnpm build`, saves each click in Chromium,
  Firefox and WebKit, offline, and lists page errors and outside requests.

## Shell

- When you run on the user's laptop (not in the cloud), `sed` is GNU sed, not
  the macOS sed. So write `sed -i`, not `sed -i ''`.

## Docs

`docs/README.md` lists the docs. `tasks/` holds the work that made each
decision, one directory for each task.
