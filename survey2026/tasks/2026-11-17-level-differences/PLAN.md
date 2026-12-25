# Plan: do the preferred-level groups want different talks?

Status: analysis done. The way to show it on a slide is open (see the last
section).

## Question

The slide "Most Wanted Talks, by Preferred Level" shows each level group's
top 5 talks. The columns look different. Are the differences real, or what
chance gives with groups of 5 to 26 people? The answer decides what the
narration may say.

## Files in this task

- `evidence/level-differences.ts`: the analysis. Run it from the project
  root: `node tasks/2026-11-17-level-differences/evidence/level-differences.ts survey.csv`.
  It prints aggregates only (group sizes, mean scores, test results).
- `evidence/survey-form.ts`: its copy of the form declaration.
- `evidence/level-differences.out.txt`: its output for the CSV below.
- `evidence/level-differences-with-agreement.ts` and `.out.txt`: the same
  analysis with the agreement test (method 4), which the user's question
  "can we say they want much the same talks?" asked for.

The project has a live copy: `pnpm level-differences`.

The input is `survey.csv` as of 2026-11-17 (53 respondents), SHA-256
`52a3dad4ffe980fe7e5f91dcfa943a7e4aa4c58980b064f4d18300bfc0302418`. The
CSV holds personal data, so it is not here (`docs/survey-data.md`).

## Method

The score of a talk is as in `docs/survey-data.md`: 0 for "Unlikely to
attend" or no answer, then 1, 2 and 3.

1. Ranks. For each pair of groups: the number of shared top-5 talks, and the
   rank correlation over all 25 talks.
2. Scores. The same comparison on the mean scores, and the size of each
   difference against the noise from the group sizes.
3. A permutation test, on each respondent's 25 scores. For a pair of groups,
   relabel their members at random 20,000 times, and count how often the
   random split gives a difference at least as large as the real one. Two
   differences:
   - Which talks: the sum of the squared gaps between the two groups' mean
     scores, after the removal of the mean gap. It measures a different
     pattern of interest, not more or less interest overall.
   - Overall level: the gap between the two groups' mean scores over all
     talks.

4. Agreement, to test a claim that two groups want the same talks. A
   permutation test that finds no difference does not show that the groups
   agree: with 5 people it has little power. So for each pair: the
   agreement of the mean scores (their correlation over the 25 talks), and
   two yardsticks with groups of the same sizes:
   - Unrelated tastes: shuffle one group's talks 20,000 times, and count how
     often the agreement is at least the real one.
   - Identical tastes: split the largest group (26 people) at random into
     two disjoint groups of the pair's sizes, and take the median agreement.
     If the sizes do not fit in 26, both shrink in proportion, which lowers
     this yardstick.

   Noise cannot make two independent groups agree, so a high agreement is
   evidence for the same tastes, and not only an absence of evidence
   against them.

The permutation test needs no assumption about the shape of the scores, and
it is exact for small groups. It needs each respondent's answers, which
`data/summary.json` does not hold, so it reads the CSV.

## Results (53 respondents)

Rank and score comparisons agree. The correlation of mean scores is 0.28
(Foundational and Foundations + intermediate), 0.75 (the two middle groups)
and 0.77 (Mostly intermediate and Advanced).

Permutation test, $p$ for "which talks" and for the overall level:

- Foundational (5) and Foundations + intermediate (11): 0.40; 0.25.
- Foundations + intermediate (11) and Mostly intermediate (26): 0.59; 0.33.
- Mostly intermediate (26) and Advanced (11): 0.41; 0.75.
- Foundational (5) and Mostly intermediate (26): 0.12; 0.71.
- Foundational (5) and Advanced (11): 0.004; 0.92.
- Foundations + intermediate (11) and Advanced (11): 0.27; 0.25.

With 6 comparisons, the Bonferroni limit for $\alpha = 0.05$ is
$0.05 / 6 \approx 0.0083$. Only Foundational and Advanced pass it.

The talks with the largest gaps between those two groups, after the removal
of the mean gap, are Boglehead Basics (+1.3) and Withdrawal Rates (+1.1):
Foundational wants them, Advanced does not. They are the only talks whose
gap is more than twice its noise.

The results did not change from 52 to 53 respondents.

Agreement (method 4):

- Foundational (5) and Foundations + intermediate (11): 0.28. Unrelated
  tastes reach it 9% of the time. Identical tastes give about 0.55.
- Foundations + intermediate (11) and Mostly intermediate (26): 0.75.
  Unrelated tastes never reached it. Identical tastes give about 0.64.
- Mostly intermediate (26) and Advanced (11): 0.77. Unrelated tastes never
  reached it. Identical tastes give about 0.64.
- Foundations + intermediate (11) and Advanced (11): 0.57. Unrelated tastes
  reach it 0.2% of the time. Identical tastes give about 0.65.
- Foundational (5) and Advanced (11): 0.01, which unrelated tastes reach
  48% of the time.

In the Foundational group, the spread of the mean scores over the talks
(0.40) is no larger than the noise of a mean of 5 people (0.44). In the
other groups, 46% to 66% of the spread is more than noise.

## Conclusions

- The three larger groups (47 of 53 people) like much the same talks. Their
  agreement is far beyond what unrelated tastes give, and as high as what
  identical tastes give with groups of these sizes. The Advanced group's
  own top 5 (Medicare, RMDs, Roth Conversions) does not change this: those
  talks are only 0.3 to 0.4 points above the neighbouring group.
- For the Foundational group (5 people), the data cannot tell. Its agreement
  with its neighbour is between what unrelated and identical tastes give,
  and its own order of the talks is mostly noise. "Neighbouring groups want
  much the same talks" is not shown for it: no difference was found, but
  that is an absence of evidence.
- The two ends differ: Foundational and Advanced, mainly on Boglehead Basics
  and Withdrawal Rates. This is the one claim about the Foundational group
  that the data support.
- No group is more or less keen overall, beyond chance.
- The rank slide makes differences look larger than they are: many talks
  are within 0.1 to 0.2 points, so small changes in score reorder the
  columns.

Limits: the test treats respondents as independent. It cannot tell "no
difference" from "too few people to see one". The Foundational group has 5
people: one person who moves from "Unlikely" to "Definitely" moves a talk's
mean by 0.6.

## Narration

The user does not want statistical words on the slides or in the narration.

> "The three larger groups, almost 90% of us, want much the same talks,
> with taxes and the open discussion at the top for all three. Only five
> people asked for the most foundational level, too few to say much about
> their order. But they do differ from the advanced members, most of all on
> the Boglehead basics and withdrawal rates."

An earlier version said "one thing is clear: they want withdrawal rates
and the Boglehead basics". The trend test below shows that neither talk is
certain on its own, so the narration names them as where the difference
shows most.

The first narration said "neighbouring groups are close". The user pointed
out that this is not shown for the Foundational group, which led to
method 4.

## How to show this on a slide

Decided by the user, 2026-11-17: the dot plot (slide "Three of Four Levels
Want the Same Talks") is the one slide in the talk, with a click for each
level and a note that names the exception. The strip plot of all 25 talks
is a backup after "Questions?". The rank columns slide is removed: in the
2026 data, Foundational's places 3 to 5 were a tie of seven talks at 1.60,
so the tie-break (the scores of everyone) chose most of that column, and
the top places of the other levels differ by 0.09 of 3.

## Trend by level, 2026-11-17

The user asked whether to add Medicare to the dot plot: its mean rises
from 1.20 (Foundational) to 2.00 (Advanced). Test: for each talk, the
covariance of level (0 to 3) and score over the respondents, against
20,000 random relabellings (`evidence/trend.ts`, `evidence/trend.out.txt`).

- Boglehead Basics falls with level, $p = 0.006$; Withdrawal Rates falls,
  $p = 0.04$. Medicare rises, $p = 0.17$: not beyond chance.
- With 25 talks tested, about one reaches $p < 0.05$ by chance. With a
  correction for 25 tests (Bonferroni, $0.05 / 25 = 0.002$), no single
  talk passes, not even Boglehead Basics. The solid finding stays the one
  above: the two end groups differ overall ($p = 0.004$, over 6 pairs).
  Boglehead Basics and Withdrawal Rates are where that difference shows
  most, but neither is certain on its own.

Recommendation: do not show Medicare as a talk that rises with level.

## Significance levels, 2026-11-17

The user asked which $p$ level these decisions use, and whether it fits.

- Used: $\alpha = 0.05$, Bonferroni-corrected for the tests that could
  have given the claim. 6 pairs of levels: $0.0083$; Foundational vs
  Advanced ($p = 0.004$) passes. 25 talks: $0.002$; none passes.
- Holm gives the same results here: the smallest $p$ of each family meets
  the same limit as Bonferroni. Benjamini–Hochberg at a false discovery
  rate of 10% also passes no talk ($0.006 > 0.1/25 = 0.004$); at 15% it
  passes Boglehead Basics only.
- Medicare was not chosen by its trend: it is the sixth talk overall, and
  the user asked about it for that. So its own $p = 0.17$ needs no
  correction, and it is still weak: a trend that strong comes about one
  time in six by chance.
- Why 0.05 with a correction is right for claims: a slide that says a
  group differs is a statement of fact to the members, and the 2026 groups
  are small (5 to 26). It is too strict for planning, where a wrong guess
  costs one less popular talk: so planning uses the means of all
  respondents, with no test.
- Rule (in `docs/survey-data.md`): solid after correction; suggestive
  (narration only) below 0.05 before correction; else no claim.

Medicare is added to the slide 6 dot plot as the sixth most wanted talk
(`top: 6`). The narration must not say that Medicare rises with level.

## Narration in the deck, 2026-11-17

The user asked for the narration in the speaker notes. The current
narration is in the notes of the slide "Three of Four Levels Want the Same
Talks" in `slides.md`, with a paragraph for each click. It follows the
narration above and adds Medicare as an answer to a question only.

- 2026-11-17: the backup slide "How Each Level Rates All 25 Talks" has
  `hide: true`, so it is not in the presentation or the PDF. To show it,
  remove `hide` while `pnpm dev` runs.
- 2026-11-17: a review found that `seededRandom` lost precision: the product
  `state * 1103515245` passes $2^{53}$, so the generator repeated after about
  10,000 values, and "20,000 rounds" used about half as many different
  shuffles. `scripts/level-differences.ts` now uses `Math.imul`, with tests
  (`scripts/level-differences.test.ts`). A new run on the 53-respondent CSV
  changes each $p$ by 0.013 or less. Foundational vs Advanced on which talks
  stays at $p = 0.004$, below 0.0083, and no claim changes side. The copies
  in `evidence/` (also `trend.ts`, with the Medicare and basics trends) keep
  the old generator. Its error probably moves those $p$ values by about
  0.01, as in the run above; they were not run again.
- 2026-11-17: the narration said "almost 90%" for the three larger groups.
  That was 47 of 53, a count from the 52-respondent CSV; with 53 it is 48
  (91%). The notes now say "nine in ten". `lib/claims.test.ts` now fails
  when `data/summary.json` changes, so that the notes are checked again.
- 2026-11-17: the user removed the hidden backup slide "How Each Level
  Rates All 25 Talks", with `StripPlot.vue`, `levelStrips`, `swarmLevels`
  and the `--chart-highlight-N` colours that only it used. The evidence of
  this task is unchanged. `rankTalks` now ranks by the score of one list of
  approaches, and a tie keeps the form's order: every caller passed the same
  list as the group and as "everyone", so the second tie-break could never
  act.
- 2026-11-17: a code review found that an empty group, or a group with the
  same mean for each talk, made a statistic NaN, so no round counted and
  the report printed "p < 0.001". The tests now return NaN, and the report
  says "not defined". The group names come from the form (`splitLabel`),
  and the CSV parsing is shared with `summarize.ts`. On the 53-respondent
  CSV every number is the same. The level slide's notes said that Advanced
  "agree on the top three", but their third is Medicare: the notes now say
  "the top two", and `lib/claims.test.ts` checks it.
- 2026-11-18: the CSV `b9008b1e…` adds three respondents, all to "Mostly
  intermediate/deeper" (now 29 of 56). The conclusions hold: Foundational
  against Advanced, which talks: p = 0.005 (solid after Bonferroni, 0.05/6);
  no other pair differs; the three larger groups agree well above unrelated
  tastes (p ≤ 0.001). The largest gaps are the same. The Medicare trend is
  now p = 0.139 (`evidence/trend.ts`), "one time in seven". Withdrawal Rates
  (1.82) and Roth Conversions (1.80) now tie for third, with AI (1.68) and
  Medicare (1.66) close behind; the ranking slide's notes say so.
- 2026-11-19: the CSV `23b85cb7…` (57 responses) adds one respondent, to
  "Foundations + intermediate" (now 12). Every other count is unchanged.
  The conclusions hold: Foundational against Advanced, which talks:
  p = 0.005 (solid after Bonferroni); no other pair differs (p ≥ 0.11); the
  three larger groups agree well above unrelated tastes (p ≤ 0.001;
  agreement 0.76, 0.57 and 0.79). The largest gaps are the same. Trends:
  Boglehead Basics p = 0.005, Withdrawal Rates p = 0.048, Medicare
  p = 0.111 ("one time in nine"). The top six overall keep their order:
  Withdrawal Rates 1.82 and Roth Conversions 1.79 for third, AI 1.67 and
  Medicare 1.63 close behind.
- 2026-11-20: the CSV `0b19c63d…` (58 responses) adds one respondent, to
  "Advanced" (now 12). The conclusions hold: Foundational against Advanced,
  which talks: p = 0.002 (was 0.005); no other pair differs (p ≥ 0.11); the
  three larger groups agree well above unrelated tastes (p ≤ 0.001;
  agreement 0.76, 0.57 and 0.81). Two notes changed. Advanced now put Taxes
  first (2.08), and Open Discussion ties for second with Medicare and Roth
  Conversions (2.00), so "agree on the top two" became that. The largest
  Foundational–Advanced gaps are now Boglehead Basics (+1.30), Taxes
  (−1.08), Roth Conversions (−1.00) and Withdrawal Rates (+0.87), so the
  note names the first three; `lib/claims.test.ts` checks both. Trends:
  Boglehead Basics p = 0.004, Withdrawal Rates p = 0.070 (no longer
  suggestive; no note used it), Medicare p = 0.100 ("one time in ten"). The
  top six overall keep their order: Withdrawal Rates 1.84 and Roth
  Conversions 1.81 for third, AI 1.66 and Medicare 1.64 close behind.
- 2026-12-25: the CSV `04e6a006…` (85 responses) changes a conclusion. The
  three larger levels no longer "want the same talks": Foundations +
  intermediate and Advanced agree less than identical tastes give. The new
  analysis, and the options for the slide's title: `tasks/2026-12-25-late-responses/PLAN.md`.
