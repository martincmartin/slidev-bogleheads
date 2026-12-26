# Plan: show the answers to "Any other topics you'd be interested in?"

Status: done, 2026-11-17. Slide "Topics You Added".

## Question

The user: there are too many answers to show them all. Which topics do
more than one response name, and what should the deck show?

## Input

`survey.csv` with SHA-256
`52a3dad4ffe980fe7e5f91dcfa943a7e4aa4c58980b064f4d18300bfc0302418`, 53
respondents. 16 answered the question. The answers were read with
`evidence/print-answers.ts`, which prints this one column only, in a random
order. No answer text is copied here (`docs/survey-data.md`, "Personal
data").

## Grouping

By hand, by the agent; the user agreed with the grouping, 2026-11-17.

- Estate planning (wills, trusts, passing on wealth): 5. This includes two
  answers that are close to estate planning, not about it by name (the user
  agreed). One asks for resources; it is not counted under the "Resources"
  talk.
- Planning software (MaxiFi, Boldin): 2.
- State taxes, and moving to a state with lower taxes: 2.
- Health and ageing: 2. One answer named both state taxes and health, so it
  is in both themes.
- Real estate (rental properties, selling a house): 2. A loose pair.
- Single topics: 3 (climate change and the portfolio; early retirement for
  savers; the order of withdrawals with ACA subsidies and IRMAA).
- Not a topic: 1 (a comment on attendance).

Estate planning and planning software are not covered by any of the 25
talks on the form. The other themes are close to a talk (Taxes, Long-Term
Care, Buying a House).

The question "Is there a financial topic … you are currently struggling
with" has 14 answers. Two more name estate planning. It is not merged into
the slide: it asks a different question.

## Options

1. A bar chart of the themes named by two or more people, with counts, and
   a line for the single topics. Chosen: it shows the result with no
   answer text, so no respondent can be recognised.
2. The same, merged with the struggling-with question: more support for
   estate planning, but it mixes two questions.
3. One line on the most-wanted slide: smallest, but loses the other
   themes.
4. A word cloud: rejected. With 15 short answers it shows word frequency,
   not topics.

## Files

- `lib/other-topics.ts`: the grouping, counts only.
- `lib/other-topics.test.ts`: fails when the number of answers in
  `data/summary.json` differs from the grouping.
- `otherTopicsAnswered` in `data/summary.json` (from `scripts/summarize.ts`).

## Later changes

- 2026-11-17: the user asked to remove "Not one of the talks on the form"
  from the slide. The grouping no longer marks new topics. The speaker
  notes still say that estate planning is not one of the talks.
- 2026-11-17: `lib/other-topics.ts` and its test are now
  `lib/free-text.ts` and `lib/free-text.test.ts`, which also hold the
  summary of the format write-ins (`tasks/2026-11-17-meeting-format/`).
- 2026-11-17: estate planning also comes up in 2 answers to the
  struggling-with question. Across both questions it is 6 different people
  (one named it in both). The topics slide's speaker notes say so; the
  slide still shows the 5 of this question only.
- 2026-11-17: estate planning was on the list of talks before. It was
  taken off the 2026 form because a recent two-part talk of five hours
  covered it. "Not covered by any of the 25 talks" above is true of the
  form only. The speaker notes now say why it is not on the form.
- 2026-11-17: the user asked to name the three single topics on the slide
  instead of counting them. The line is now "Also climate risk, early
  retirement, and the order of withdrawals, once each." (our words).
- 2026-11-17: then the user asked to show the three as bars like the
  others, each with "1". They are now themes with a count of 1, and the
  line under the chart is gone. The slide uses smaller text and rows to
  fit eight rows.
- 2026-11-18: a new CSV (SHA-256
  `b9008b1e7bff53f29140f257d588e8fbd9ccdba4994c37a18c657c056980de3f`, 56
  responses: the first 53 rows give the old summary byte for byte) adds one
  answer. It is a new theme, "Transition to retirement" (the money, and
  staying busy, connected and well), with a count of 1. The same answer is
  also in the struggle column, so that respondent read the two questions as
  one: evidence for clearer wording next year. The slide fits nine rows.
- 2026-11-19: the CSV `23b85cb7…` (57 responses; the first 56 rows give
  the same counts) adds one answer. It is a new theme, "Business
  ownership" (owning and selling a small business), with a count of 1. The
  slide has ten rows: their gap is now 0.2rem, so that the tenth fits.
- 2026-11-20: the user: estate planning on this slide corrects our taking
  it off the form, and says nothing new: the two-part talk was well
  attended. The title is now about the other answers: "Many other ideas are
  about life changes". After estate planning, no theme has more than two,
  and 7 of the 13 mentions are of a life change (`lifeChange` in
  `lib/free-text.ts`, judged by hand: state taxes (moving), health and
  ageing, early retirement, transition to retirement, business ownership).
  Left out as not clearly a change in life: planning software, real estate
  (rental properties as well as selling a house), climate risk, the order
  of withdrawals. Those five themes' bars are in the accent. Options given:
  this (chosen); "no other topic was named by more than two" (safe, but no
  insight); a list of the next themes.
- 2026-12-25: the CSV `04e6a006…` (85 responses, 27 answers): all answers
  grouped again. The user asked to drop the themes that one person named,
  and to give their number in a line under the chart: `tasks/2026-12-25-late-responses/PLAN.md`.
- 2026-12-26: the bars are now shares of the answers, not numbers of people, and
  the line under the title gives the answers as a share of all responses:
  `tasks/2026-12-25-late-responses/PLAN.md`.
