# Survey data

This doc covers `survey.csv`: what it holds, which of its data is personal,
what may go into the deck, and how the deck gets its numbers from it. Read it
before you read, copy, import or analyse the CSV, add a file that holds
survey data, or add an analysis for a chart. Tasks:
`tasks/2026-11-16-chart-framework/`, `tasks/2026-11-17-level-differences/`,
`tasks/2026-11-17-other-topics/`, `tasks/2026-11-17-meeting-format/`,
`tasks/2026-11-17-comments/`, `tasks/2026-12-25-late-responses/`.

## From the CSV to the slides

- `survey.csv` is not in git (`.gitignore`). Each person who has it puts it in
  the project root.
- `lib/survey-form.ts` declares the questions that the charts use: each
  answer text, in the form's order, and for each talk and each interest
  level its short name. The interest score of each level is there too.
- `scripts/summarize.ts` reads the CSV, checks it against the form, and
  writes `data/summary.json` (format: `lib/summary.ts`). The JSON holds counts
  only. It is in git, so the deck builds without the CSV.
- `pnpm dev`, `pnpm build`, `pnpm export` and `pnpm handout` run the script
  first, if the CSV is there. While `pnpm dev` runs, a plugin in
  `vite.config.ts` runs it again each time the CSV changes, and the slides
  update. If the CSV does not match the form, the terminal shows the error,
  and the slides keep the last good summary. `pnpm validate` fails if the
  JSON is out of date.
- `lib/survey.ts` makes objects from the JSON and the form, and computes the
  scores and the rankings. `lib/slides.ts` makes each chart's input from them.
- The slide titles and the speaker notes state results as text, so a new CSV
  can make them false. `lib/claims.test.ts` holds the SHA-256 of the
  `data/summary.json` for which they were last checked, and fails when it
  changes. Then check each number and claim, run `pnpm level-differences`,
  and update the hash. The same file tests each title claim that code can
  compute. When you write a claim in a title or a note, add its test there.

To add an analysis: declare its question in `lib/survey-form.ts`, add its
counts to `summarize` and `Summary`, and compute from the counts in
`lib/survey.ts`. Store counts in the JSON, not values that the deck can
compute from counts.

The script is in TypeScript, so that the script and the deck share
`lib/survey-form.ts`: see the task for the comparison with Python, R and
Rust. If an analysis needs statistics that TypeScript does not have, a script
in another language can write its own JSON of numbers.

## Interest score

A talk's score is the mean, over a group of respondents, of each
respondent's level score (`INTEREST_LEVELS` in `lib/survey-form.ts`). No
answer scores the same as "Unlikely to attend". A tie in a ranking keeps
the form's order (`rankTalks` in `lib/survey.ts`).

Two talks with scores that the data cannot separate can also rank as a tie:
`TIED_TALKS` in `lib/survey-form.ts` lists them, and a ranking then gives
them in the form's order. Before you add a set, test the difference between
its talks over all respondents, with a paired test (`pairedShare` in
`tasks/2026-12-25-late-responses/evidence/reanalysis.ts`). Many neighbours in
the ranking are ties in this sense, so add a set only when the order matters
on a slide. If a new CSV puts another talk between them, the scores decide.

The approach groups are small (the smallest has 7 respondents in the 2026
data), so their scores have large steps and many ties. Before you say on a
slide that groups want different talks, or the same talks, run
`pnpm level-differences`: it tests each claim against chance. That no
difference is found does not show that two groups agree: for that, their
agreement must be well above what unrelated tastes give.

A claim is solid at $p < 0.05$ after a correction for the number of tests
that could have given it (Bonferroni: 0.05 divided by that number). Below
0.05 before the correction only, call it suggestive, in the narration and
not on a slide. Above 0.05, make no claim of a difference. The choice of
which talks to plan uses the means of all respondents, with no test: the
test is only for claims that groups differ. For the 2026 data,
see tasks `tasks/2026-11-17-level-differences/` and
`tasks/2026-12-25-late-responses/`. The script reads the CSV and prints
aggregates only.

## Free-text answers

A slide or its notes show free-text answers as a summary in our own words
(themes with counts, or short phrases), not as answer text.
`lib/free-text.ts` holds each summary, made by hand, and the number of
answers that it covers.
`data/summary.json` holds the number of answers from the CSV
(`otherTopicsAnswered`, `struggleAnswered`, `commentsAnswered`,
`formatWriteIns`). When a new CSV changes one of
these numbers, `lib/free-text.test.ts` fails: summarise the answers again
and update the summary and its task. To read the answers of one column
only, use `tasks/2026-11-17-other-topics/evidence/print-answers.ts` (change
the column it reads). Never save its output in the project.

A multi-select question (the format question) is counted as the sets of
options that respondents ticked (`formatChoices`). Each option is found by
its text, because a write-in can hold commas.

## The file

`survey.csv` is the export of the survey form: one row for each response, one
column for each question. A quoted field can hold commas and line breaks, and
some column titles hold line breaks. Use a CSV parser, not a split on commas.

Kinds of column:

- Single choice: one answer from a fixed list, for example "Which approach to
  a Bogleheads talk would you most prefer?". `lib/survey-form.ts` declares
  the answers of each one that a slide uses; an undeclared answer in the
  CSV stops `pnpm summarize`.
- Likert grid: the "How interested are you in attending each of these talks?
  [<talk>]" columns. Each has the same four levels.
- Multi-select: the answers are joined with `, ` in one field, for example
  "Format: How would you prefer our meetings to be structured?".
- Free text: the "Optional", "If yes or maybe", "Is there a financial topic"
  and "Any other comments" columns.
- Personal: `Name`, `Email` and `Timestamp`.

An empty field means that the respondent did not answer. Count only the
answers, and say on the slide how many respondents answered.

## Personal data

The `Name` and `Email` columns identify people. A free-text answer can also
identify a person.

- Never put the CSV, or a row of it, into the deck or into a file that the
  deck imports. A built deck is public when it is deployed.
- Never copy the CSV, or a row of it, into a task directory. Record its
  SHA-256 instead.
- A chart gets counts only. If a slide must quote a free-text answer, ask the
  user first.
- A script that reads the CSV prints no cell text, also not in an error: an
  error names the response and the column. A misplaced cell can hold a name
  or an email, and an agent's terminal output goes into its session log.
- The speaker notes are in the built deck, so they are public too. The
  free-text rules apply to them. Do not retell the answer of one person, or
  a detail (a life event, a plan, a circumstance) that a member could
  recognise. Give a theme that several people share, with a count or "some"
  or "several".

## Answer order

The CSV gives the answers in the order of the responses, not in the order of
the question. For a question whose answers have an order (levels, Likert
scales), declare the order in `lib/survey-form.ts` and count into it.
