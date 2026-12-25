# Bogleheads survey 2026

A Slidev deck that shows the results of the Boston Bogleheads 2026 member
survey. `AGENTS.md` and `docs/` hold the project's rules.

- `pnpm install`
- `pnpm dev`, then open <http://localhost:3030>. It also prints the URL of the
  handout's live page.
- `pnpm handout`: the handout, `survey2026.pdf`: each slide except the backup
  slides, with its text for readers under it
- `pnpm export`: a PDF with one page for each click
- `pnpm format`: format the files
- `pnpm validate`: the check to run before a commit

`survey.csv` is not in git. To regenerate `data/summary.json`, put it in the
project root and run `pnpm summarize`.
