# Boston Bogleheads talks

Slidev talks for the Boston Bogleheads, and the theme that they share.

## Read before you act

- Before you write a headline, lay out a slide, use a colour or a font in a
  talk, or change or choose a theme colour: `docs/theme.md`.
- Before you use a measurement of a venue (room light, the projector, what
  the eye can tell apart): `~/Develop/slidev/calibration/docs/results.md`.
  Measurements live there; this repository holds only the decisions that
  use them, and cites them.
- Before you propose or edit text that a viewer or a reader sees: "Text that
  people see" below, and the `public-writing` skill.
- Before you make a new talk, or change a talk's handout or its settings: "The
  handout", "The formatter" and "The spelling rules" below.
- Before you edit a deck: the `slidev-practices` skill.
- Before you write TypeScript: the `typescript-practices` skill.
- Before you start work that changes files, make a worktree, or commit:
  "Worktrees" below.

## Text that people see

The words that a viewer, a reader or the speaker sees are the user's to
write: the text on a slide (titles, subtitles, labels, lists, and text that
the code holds, such as in `survey2026/lib/`), the handout text and the
speaker notes.

- **Never generate this text on your own initiative.** Write a first draft
  only if the user explicitly asks for it.
- **A placeholder is the name of what goes there**, and nothing more: "title",
  "speaker notes". It needs no permission. Do not write a placeholder that
  reads as real text.
- **Give each new slide a handout section and a speaker notes section.** The
  handout section is empty, because its first word names it. The notes come
  last, because Slidev takes only a slide's last comment as its notes: without
  them, the handout section becomes the notes, and is not in the handout. The
  notes always have some text, at least the placeholder, because a formatter can
  remove an empty comment. So give a slide with no notes the placeholder too:

  ```md
  <!-- handout

  -->

  <!--
  speaker notes
  -->
  ```

- **Propose each edit before you make it.** Show the current words and the
  new words in the chat, and wait for the user's explicit permission. A
  request to change code, layout or visuals is not permission to change the
  words. Permission for one edit does not cover the next one.
- If the user gives the exact words, that is the permission: make that edit.
- If a change to the data or to a chart makes a text wrong, report it, and
  propose the correction.

## The handout

Each talk makes its handout with the shared tool, `slidev-addon-handout`: a PDF
with each slide, and under it the text of the slide's `<!-- handout -->`
section. `pnpm dev` prints the URL of its live page, which shows the text as
you write it.

- **A new talk adds the tool**: the package, pinned to a commit, `handout` in
  the headmatter's `addons`, and a `handout` script. `survey2026/` is the
  example, and the steps are in the tool's
  [README](https://github.com/martincmartin/slidev-tools/tree/main/handout).
- **The settings** (which clicks get a page, a slide that is left out, text that
  a click replaces) are in the tool's
  [`docs/handout.md`](https://github.com/martincmartin/slidev-tools/blob/main/handout/docs/handout.md),
  or in its working copy, `~/Develop/slidev/tools/main/handout/`.
- **To change the tool**, change it in its own repository, and then move each
  talk that needs the change to the new commit.

## The formatter

Each talk formats its files with Prettier and the shared plugin,
`slidev-prettier`: the deck, its speaker notes, its handout text and the docs. A
new talk adds the plugin, pinned to a commit, and the settings that make VS Code
format on save. `survey2026/` is the example (`.prettierrc.json` and
`.vscode/settings.json`), and the steps are in the plugin's
[README](https://github.com/martincmartin/slidev-tools/tree/main/prettier). To
change it, do as for the handout tool.

## The spelling rules

Each talk checks its spelling with cspell (`pnpm check:spelling`) and the shared
rules, `slidev-cspell`: US English, the British spellings that cspell accepts, and
patterns for the parts of a deck that do not show. A new talk adds the package,
pinned to a commit, and a `cspell.json` that imports it. `survey2026/` is the
example, and the steps are in the package's
[README](https://github.com/martincmartin/slidev-tools/tree/main/cspell). To
change a rule, do as for the handout tool.

## Layout

- `tasks/`: one directory for each decision, with its evidence.
- `docs/`: the docs for all talks.
- `theme/`: what the talks share: `palette.css`, the colours.
- `survey2026/`: the 2026 survey talk, a project of its own (its
  `AGENTS.md`).

## Worktrees

The repository is in `bogleheads/main/`, on the branch `main`. Each worktree
is beside it (`bogleheads/work1/`, `bogleheads/work2/`), on its own branch.

- **Do not work in `main/`.** Keep it on `main` with no changes, so that each
  worktree can always rebase on it, and `main` can always fast-forward to a
  worktree's branch.
- **To start work**, in your worktree: `git rebase main`.
- **To commit**, when the user approves: commit on your branch,
  `git rebase main`, then `git -C ../main merge --ff-only <your branch>`.
- **To make a worktree**, in `main/`: `git worktree add ../work3 -b work3`.
  Then run `pnpm install` in each project that you use.
