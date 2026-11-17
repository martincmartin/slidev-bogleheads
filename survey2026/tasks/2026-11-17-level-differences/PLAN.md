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

## Conclusions

- No two neighbouring groups differ beyond chance. That includes the
  Advanced group's top 5 (Medicare, RMDs, Roth Conversions), which looks
  different on the rank slide: those talks are only 0.3 to 0.4 points above
  the neighbouring group.
- The two ends differ: Foundational and Advanced, mainly on Boglehead Basics
  and Withdrawal Rates.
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

> "Interests shift gradually from left to right. Neighbouring groups are
> close; none differs from the next by more than chance would give. But the
> two ends do differ: newcomers want withdrawal rates and the Boglehead
> basics, and advanced members don't. Taxes and the open discussion are at
> the top for three of the four groups. The newcomer column is only five
> people, so treat its order as a hint."

## Open: how to show this on a slide

See the options in the conversation of 2026-11-17. To be decided by the
user.
