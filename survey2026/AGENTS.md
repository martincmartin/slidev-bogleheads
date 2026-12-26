# Bogleheads survey 2026 deck

A Slidev deck that shows the results of the Boston Bogleheads 2026 member
survey. The slides are in `slides.md`. The targets are a PDF and a static HTML
build, for example on GitHub Pages.

## Read before you act

- Before you read, copy, import or analyse `survey.csv`, add a file that holds
  survey data, or add an analysis for a chart: `docs/survey-data.md`.
- Before you add or change a chart, a chart component or a chart token:
  `docs/charts.md`.
- Before you change the aspect ratio, a colour, a text size, the colour scheme
  or the theme: `docs/venue.md`, and for colours and fonts `../docs/theme.md`.
- Before you write or change a slide's headline or layout: `../docs/theme.md`,
  "Visual style".
- Before you edit slides, a component or a style: the `slidev-practices` skill.
- Before you write or review TypeScript: the `typescript-practices` skill.

## Slides

- The speaker notes are the speaker's cues, not a script: a few words for each
  point, not full sentences to read aloud. They go in the slide's last HTML
  comment, with a `[click]` marker before the cues of each click.
- The user writes all text that people see: `../AGENTS.md`, "Text that people
  see".

## Commands

- The package manager is pnpm.
- `pnpm validate`: the check to run before a commit. It checks that
  `data/summary.json` is up to date (if `survey.csv` is there), checks the
  format (Prettier) and the spelling, type-checks, lints, runs the tests and
  builds the deck. It
  also checks the handout (`check:handout`), and fails while the deck is linked
  to a working copy of a package (`check:pinned`), because the link's path is
  only on one computer. The steps run at the same time (the `check:*` scripts,
  `typecheck`, `lint` and `test`): none writes what another reads. Nothing
  type-checks the scripts in `slides.md`: Vite removes their types.
- `pnpm format`: formats the files with Prettier (`.prettierrc.json`) and the
  shared plugin, `slidev-prettier` (`../AGENTS.md`, "The formatter"). It wraps
  the speaker notes and the handout text in `slides.md`, and refuses a Markdown
  file or a deck with `*` in its math: write `\ast`. VS Code does the same on
  each save, if you open this directory in it (`.vscode/settings.json`).
  `tasks/` is not formatted: its records do not change.
- `pnpm check:spelling`: cspell, in US English, on the deck and on the code that
  holds the labels (`cspell.json`). Put a correct word that it does not know,
  such as a name, in `words`. The British spellings that it refuses are in the
  shared rules, `slidev-cspell` (`../AGENTS.md`, "The spelling rules").
- `pnpm typecheck`: `tsc` (TypeScript 7) for `lib/`, `scripts/` and
  `vite.config.ts`, and `vue-tsc` for `components/`
  (`tsconfig.components.json`).
- `pnpm lint`: typescript-eslint's strict and stylistic type-checked rules
  (`eslint.config.js`), with no warnings allowed.
- The package `typescript` is an alias of `@typescript/typescript6`, and
  `@typescript/native` is TypeScript 7, which gives `tsc`. This is not an
  oversight: `vue-tsc` and typescript-eslint need the JavaScript API of
  TypeScript 6, which TypeScript 7 does not have. `types/slidev-client.d.ts`
  declares the part of `@slidev/client` that the components use, because its
  TypeScript source fails this project's strict options.
- `pnpm summarize`: writes `data/summary.json` from `survey.csv`.
- `pnpm export`: a PDF with one page for each click, to check each click.
- `pnpm handout`: the handout, `survey2026.pdf`, with the shared handout tool
  (`../AGENTS.md`, "The handout"). It has one page for each slide, at its last
  click (`handoutPages: last` in the headmatter). One page is enough where
  each click only adds to its slide. If a click changes or removes something,
  give that slide its own `handoutPages`, as the slide with the favorites of each
  level has. A backup slide after the
  end has `handoutHidden: true`.
- `pnpm level-differences`: tests whether the preferred-level groups want
  different talks, or the same talks. Aggregates only.
- `pnpm browsers <dir>`: after `pnpm build`, saves each click in Chromium,
  Firefox and WebKit at the same time, offline, and lists page errors and
  outside requests. Before each screenshot it waits for the slide's animations
  to end. `pnpm install` installs Chromium only. Install the other two once with
  `pnpm exec playwright install firefox webkit`.

## Shell

- When you run on the user's laptop (not in the cloud), `sed` is GNU sed, not
  the macOS sed. So write `sed -i`, not `sed -i ''`.

## Docs

`docs/README.md` lists the docs. `tasks/` holds the work that made each
decision, one directory for each task.
