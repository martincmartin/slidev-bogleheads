# Boston Bogleheads talks

Slidev talks for the Boston Bogleheads, and the theme that they share.

## Read before you act

- Before you use a colour or a font in a talk, or change a theme colour or
  font: `docs/theme.md`.
- Before you use a measurement of a venue (room light, the projector, what
  the eye can tell apart): `~/Develop/slidev/calibration/docs/results.md`.
  Measurements live there; this repository holds only the decisions that
  use them, and cites them.
- Before you change the theme's visual style (layout, headlines):
  `tasks/2026-11-18-theme/PLAN.md`, until the theme's doc covers it.
- Before you edit a deck: the `slidev-practices` skill.
- Before you write TypeScript: the `typescript-practices` skill.
- Before you start work that changes files, make a worktree, or commit:
  "Worktrees" below.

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
