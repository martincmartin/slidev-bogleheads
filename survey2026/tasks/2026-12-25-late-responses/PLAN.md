# Plan: the 85-response survey, with all analysis done again

Status: done, 2026-12-26. The level slide is the favorites of each level, with
the line grid and the joined dots ("Different levels prefer different talks") as
backup slides after the end (see "The favorites of each level"). The user
approved the first line of "What we heard", and writes the speaker notes.

## Question

The late responses are in. The user asked to do all analysis again, with the
grouping of the free-text answers into themes; to list withdrawal rates
before Roth conversions, because they are tied; and to check whether "Three
of four levels want the same talks" is still true, or whether there is a
better takeaway.

## Input

`survey.csv` with SHA-256
`04e6a006a07af45491d3d761abab9017a70a5405edcb817954d3b7130cbc9011`, 85
responses. Its first 58 rows give the summary of the 58-response CSV byte
for byte. No two rows have the same answers. The 27 late respondents do not
differ from the first 58 on which talks ($p = 0.42$) or on overall interest
($p = 0.22$).

## Files

Each script prints aggregates only. Run it from the project root, as its
first lines say.

- `evidence/top-ranking.ts`, `.out.txt`: how sure the order of the most wanted
  talks is: each pair of the top eight, and the interval of each talk's rank.
- `evidence/top-by-level.ts`, `.out.txt`: the most wanted talks of each level,
  how sure each rank is, and two splits into a basic and an advanced group.
- `evidence/ties-by-level.ts`, `.out.txt`: the top ten of the two basic levels
  together and of Advanced, with ties, and which talks clearly beat which.
- `evidence/fourth-or-fifth.ts`, `.out.txt`: each level's fourth talk against
  its fifth.
- `evidence/tied-within-noise.ts`, `.out.txt`: the top five of each level when
  talks within noise of each other are tied, for six thresholds.
- `evidence/relative-interest.ts`, `.out.txt`: each level's interest in each
  talk, relative to the level's own mean.
- `evidence/one-level-apart.ts`, `.out.txt`: Withdrawal Rates at Advanced and
  Roth Conversions at Foundational, each against the other levels.
- `evidence/reanalysis.ts`, `.out.txt`: the ranking with paired tests, the
  pairs of levels with more rounds, the trends, early against late.
- `evidence/levels.ts`, `.out.txt`: the level slide's claim and the
  alternatives.
- `evidence/skew.ts`, `.out.txt`: the slope of each talk's score on the
  level, with corrections and intervals.
- `evidence/pairs.ts`, `.out.txt`: the pairs of talks that separate most by
  level, with a correction for all 300.
- `evidence/closeness.ts`, `.out.txt`: which level is closest to which, with
  the groups cut to equal sizes.
- `evidence/middle.ts`, `.out.txt`: the talks that the two middle levels
  want more than both ends.
- `evidence/level-slide/`: a picture of each option for the level slide, and
  the code of the line grid as it first was.
- `evidence/overlaps.ts`, `.out.txt`: the format shares, and the struggle
  answers against the closed questions.
- `evidence/level-differences.out.txt`: `pnpm level-differences`.
- `evidence/lib/`, `evidence/scripts/`: copies of the project's code that
  these use.

## The ranking

Taxes 2.24, Open Discussion 2.00, Roth Conversions 1.91, Withdrawal Rates
1.89, AI 1.68, then RMDs and Cybersecurity (both 1.67), Medicare 1.65, TIPS
1.64 and Bonds 1.62.

- Withdrawal Rates and Roth Conversions differ by 0.012 (paired test,
  $p = 1.00$): a tie, listed in the form's order (`TIED_TALKS`). `rankTalks`
  applies a tie only when its talks are next to each other. Rejected: to
  rank both by their mean, which moves both talks to a wrong place if later
  data separates them.
- Fifth to tenth place are within 0.06: no order there is certain.
- The Boglehead basics (19th) are no longer in the bottom five. Charitable
  Giving is.
- The level slide shows seven talks, not six, because sixth and seventh tie
  exactly. With six, Cybersecurity would also take the contrast row from
  the basics (a gap of 0.97 against 0.95).

## Do three of four levels want the same talks?

No longer. Levels: Foundational 7, Foundations + intermediate 17, Mostly
intermediate 44, Advanced 17.

- Foundational against Advanced, which talks: $p = 0.002$, solid.
- Foundations + intermediate against Advanced: $p = 0.0088$ (600,000
  rounds), just over the Bonferroni limit of $0.0083$: suggestive. With 58
  responses, no pair of the larger levels was below 0.11. Their agreement is
  0.57. Two random groups with identical tastes agree that little 0.2% of
  the time.
- The three larger levels in one test: $p = 0.033$. As a step-by-step shift
  with the level: $p = 0.003$, and $p = 0.001$ with all four.
- The middle level agrees with each neighbour as well as identical tastes
  do (0.77 and 0.85).

The tied pair shifts a lot. Withdrawal Rates minus Roth Conversions
is +1.29, +0.18, +0.05 and −0.88 from Foundational to Advanced. The trend
has $p < 0.001$, $p = 0.005$ without the Foundational level, and
$p = 0.003$ after a correction for all 300 pairs of talks. It is the
strongest of the 21 pairs of the seven most wanted talks.

One list still serves most members. The interest of each level in the four
most wanted talks, as a share of its interest in its own top four:
Foundational 82%, Foundations + intermediate 97%, Mostly intermediate 100%,
Advanced 94%.

### Options for the title, best first

1. "Withdrawal rates or Roth? It depends on level". The strongest result,
   new after the ranking slide, and two rows next to each other show it.
   The note under the chart then says that the top four talks suit every
   level but Foundational.
2. "One short list suits three of four levels". True (94% to 100%), nearest
   to the old title and useful for planning, but the chart does not show it
   at a glance.
3. "Three of four levels put taxes first". True of the means, but taxes
   lead at Advanced by 0.05 (first in 57% of bootstrap samples), and it
   repeats the ranking slide.
4. The old title: contradicted by the results above.

"As level rises, Roth conversions overtake withdrawal rates" says the same
as option 1, but wraps to two lines and pushes the note off the slide.

### The line grid

The user: the dot plot does not show option 1 well. Its new slide, after the
dot plot, has eight small line charts in a grid of four by two, with the
levels on the x axis (`LineGrid.vue`), and option 1 as its title. Withdrawal
Rates and Roth Conversions are next to each other, in the accent. One chart
with eight lines was the first idea: seven of the eight lines end within 1
of 3 points of each other, so their labels and crossings would hide the
pair. The dot plot can then have option 2 as its title.

### Which talks skew by level

The user asked which talks skew to the advanced levels, which to the basic
ones, and which to neither. `evidence/skew.ts` fits each talk's score on the
level. The change is from Foundational to Advanced, of 3.

- To the advanced: Roth Conversions, +1.04, $p = 0.006$. Corrected for the
  slide's 8 talks 0.04, for all 25 talks 0.11. Without the 7 Foundational
  respondents it is +0.35, $p = 0.32$.
- To the basic: Boglehead Basics, −1.07, $p = 0.006$. Corrected for 25
  talks 0.10. The correction for 8 (0.04) is too lenient: the slide shows
  this talk because its gap is large. Without Foundational: −0.82,
  $p = 0.02$.
- No skew is certain for the other 23. Withdrawal Rates and Bonds lean to
  the basic ($p$ about 0.07), Medicare to the advanced ($p = 0.08$).
- No talk is shown to be flat: each 95% interval is about 1.5 wide.
- Pairs of talks separate by level more clearly than single talks. Corrected
  for all 300 pairs: Roth Conversions and Boglehead Basics $p = 0.003$ (the
  strongest), Withdrawal Rates and Roth Conversions $p = 0.004$, RMDs and
  Boglehead Basics $p = 0.03$. Without the Foundational level, the first two
  are not certain; RMDs and Boglehead Basics is ($p = 0.02$).

### Which levels are close to each other

The user asked. Agreement is the correlation of two levels' mean scores over
the 25 talks (`evidence/closeness.ts`).

- Mostly intermediate is closer to Advanced (0.85) than Foundations +
  intermediate is (0.57). With 17 random people of Mostly intermediate, it
  is still 0.80, and 0.2% of such draws agree as little as 0.57.
- Mostly intermediate is about as close to Foundations + intermediate (0.77)
  as to Advanced ($p = 0.25$).
- Foundations + intermediate is closer to Mostly intermediate (0.77) than to
  Foundational (0.48). With 7 random people of Mostly intermediate it is
  0.64, and 4.6% of the draws agree as little as 0.48: suggestive.

So the levels are not two pairs. The three larger ones are a chain, and
Foundational is apart from all of them.

### Talks for the middle levels

The user asked which talks the two middle levels want more than both ends.
None is shown (`evidence/middle.ts`; the best is Bonds, $p = 0.14$, and 0.33
after the correction for 25 talks).

- AI vs. Indexing has the shape, but the leads are small (+0.20 and +0.36,
  $p = 0.27$).
- Open Discussion does not: Advanced wants it as much as Mostly intermediate
  does (2.00 and 1.98). Only Foundational is low.
- Bonds peaks at Foundations + intermediate (2.12) and falls to 1.06 at
  Advanced. The lead over Advanced is +0.74 ($p = 0.004$ alone), over
  Foundational +0.37 ($p = 0.14$).
- The middle levels give higher scores to most talks. With each person's own
  mean removed, only Bonds and Gold keep the shape, and neither is certain.

### One slide for level and talk

The user asked for one slide in place of the dot plot and the line grid, and
chose the dot plot with its rows ordered by skew. The title is the user's:
first "Talk preference by level", then "Different levels prefer different
talks". The data supports it: the preferences shift with the level
($p = 0.001$ with all four levels). The options, best first (pictures in
`evidence/level-slide/`):

1. Dots by skew, with the two end levels joined (`joined-ends-only.png`;
   chosen). The two lines cross once, which is the story, and the slide
   still shows how much each level wants each talk. The order of the four
   levels on Roth Conversions is exactly reversed on Boglehead Basics.
2. All four levels joined (`joined-all-four.png`). The lines tangle from
   Cybersecurity to Open Discussion, where three levels are close.
3. One bar for each talk's skew (`bars-by-skew.png`). The direction is the
   easiest to read, but it hides how much each level wants a talk, and it
   gives the same weight to the six bars that chance could explain.
4. Dots by skew, not joined (`dots-by-skew.png`). The reversal is hard to
   see.
5. Two lines, Withdrawal Rates and Roth Conversions (`two-lines.png`). The
   simplest, but it leaves out the basics, the other end of the skew.
6. The line grid (`line-grid.png`). The viewer must compare panels. Later
   the same day the user put it back after the dot plot, to compare them,
   with the same title, with no panel in the accent, and with its panels in
   the order of the skew too: the talks that rise with the level first, and
   the clearest falls last.

Until then, the dots were not joined, because the rows had no order. The
order by skew gives them one.

The clicks: the levels, from Foundational to Advanced, one at a time, then
the lines on a click of their own. The user asked which is better. With the
lines on the last click, each level first shows as positions, all four
levels appear in the same way, and the crossing is the end of the story.
With a line on the click of its level, the first and the last level would
look different from the two in the middle, with no reason yet.

Later the same day the user asked for the Foundational line on a click of its
own near the start. So each line now comes right after the dots of its level:
Foundational dots, its line, the two middle levels, Advanced dots, its line.

Later still, the user chose the line grid for the talk. The joined dots moved
to the end, as a backup slide after a new closing slide, "fin". The backup
slide is not in the handout (`handout: false`).
2026-12-25: `pnpm handout`, with the shared handout tool, replaced `pnpm pdf`,
and the key is now `handoutHidden: true`.

The line of the Foundational level is the palest blue: 1.32:1 in the room
light, just over `LEVEL_FLOOR`. The lines are 5 px wide, so that it stays
visible.

### The favorites of each level

The user: after "Different levels prefer different talks", people will wonder
which talks each level prefers. A new slide replaces the line grid, which
is now a backup slide after the end. It lists each level's five most wanted
talks, numbered, with one number for equal scores. The title and the legend
(bottom left) are the user's.

- Each list has two parts, from the user: the level's own five most wanted
  talks, and then where the level ranks the rest of the five most wanted talks
  of all respondents. So it says what the level wants most, and how it ranks the
  talks that all want most. Bold marks a talk that is not one of the overall
  five. A dashed line is between the parts. Rejected: a zigzag, which says that
  numbers are skipped, but Foundations + intermediate goes from 5 to 6.
- Five, from the user, because one number then serves both parts, and the
  overall five are those on the ranking slide. It cuts no exact tie, except at
  Foundational, where seven talks tie for fifth (10 points each, 7 people).
  Taxes is the one listed, because it has the most "Definitely". Earlier
  versions had six for each level: RMDs and Cybersecurity tie for sixth
  overall, so the second part and the bold needed seven, and the last talk at
  Foundational was there only by the form's order.
- The overall cut is narrow: AI has 143 points, and RMDs and Cybersecurity 142.
- The order of talks with one number, from the user: the most "Definitely"
  first, then the most "Probably", then "Might", then the form's order.
  Rejected by the user: alphabetical.
- Two clicks, from the user: Roth Conversions in the accent, then Withdrawal
  Rates in its place. The handout has a page for each click. Roth Conversions is
  in the first five of the two deeper levels, 6th at Foundations + intermediate
  and 20th at Foundational, so it rises at each step. Withdrawal Rates is in the
  first five of every level except Advanced (14th). With lists of six, both
  absences are sure (`evidence/one-level-apart.ts`): over bootstraps, Withdrawal
  Rates is out of the top six at Advanced in 96% of the draws, and at the other
  levels in 8% or less. Roth Conversions is out at Foundational in every draw.
  Its sixth place at Foundations + intermediate is the unsure one: out in 40%.
  Rejected: Boglehead Basics on the second click, which is on one list only.
- The accent is 2.21:1 in the room light, and these names are 18 px:
  `docs/venue.md` keeps the accent for large text. The user has not decided yet
  whether that is enough. The alternative is ink with an accent underline.
- Twelve cuts a tie at Mostly intermediate and at Advanced. Thirteen cuts none
  at any level, but is 52 entries.
- The order is what the respondents answered, not a sure order of what each
  level wants. The talk at a list's end and the next one are 1 to 3 points
  apart, and at four talks $p = 0.25$ or more at each level
  (`evidence/fourth-or-fifth.ts`). Rejected for now: one number for all talks
  within noise of each other (`evidence/tied-within-noise.ts`, $p < 0.30$),
  because the ties at the end of a list are then up to 13 talks long.
- Compare one talk across levels relative to each level's own mean over all 25
  talks (`evidence/relative-interest.ts`): 1.21 at Foundational, then 1.50,
  1.49 and 1.40. Boglehead Basics falls at each step (+0.51, +0.09, −0.38,
  −0.64), and Emotions is highest at Foundational (+0.22, −0.26, −0.01, −0.40).
  No single difference between the first two levels is certain: the smallest
  $p$ is 0.03, for Roth Conversions, and 0.48 after a correction for all 25
  talks. The order in a level's list does not depend on its mean.

## Other topics: grouped again

27 answers. Two name no topic (attendance; a remark on the value of talks).
An answer can be in two themes. Grouped by hand, by the agent; the user has
not yet reviewed the grouping.

- Estate planning: 7 (was 5). New: leaving assets to children, and life
  insurance to pass on assets.
- Health and ageing: 4 (was 2). New: downsizing or ageing in place, and
  continuing care.
- Retiring: 2. Joins two themes that were separate (early retirement, the
  transition to retirement).
- Loss of a spouse: 2. New: the tax penalty for a surviving spouse. The
  answer on selling a house after a death or divorce is here and in Real
  estate.
- State taxes 2, planning software 2, real estate 2: unchanged.
- Retirement income: 2. Joins the order of withdrawals with a new answer on
  an income stream without an annuity.
- One person each: business ownership, advisors and their fees, climate
  risk, fixed annuities (MYGAs) against bonds and savings, and an endowment.
  The user asked to drop these from the chart and to say how many there are.

"Many other ideas are about life changes" holds: after estate planning, 10
of the 16 mentions on the chart, and 11 of 21 with the single topics, are of
a life change.

## Struggles, format, volunteers, comments

- Struggle answers: 25, of which 22 are real questions (the same 3 as
  before are not). 14 would present or lead, 6 did both, so 30 offer
  something. 14 of the 22 also chose the group discussion.
- Across both free-text questions, several answers are about a spouse or
  family who would have to take over the finances. It is on no slide: the
  struggle answers stay private. (Changed 2026-12-26: see "The themes of the
  struggle questions".)
- Format: 84 answered. The talk 89% (75), a discussion format 58% (49; was
  63%), the panel 58% (49). No new write-in.
- Presenting: 4 yes, 10 maybe. Planning: 4 yes, 22 maybe, 20 with ideas.
- Comments: 24. Thanks in about 14, distance or schedule in 6 (one asks to
  attend online), the posted slides and notes in 4. No new phrase in the
  cloud: the user agrees to each quote first.

## Slide text that the user asked for, 2026-12-25

- The ranking slide said "No answer counts as Unlikely to attend", which can
  also mean that there is no such answer. It is now "A talk left blank
  counts as".
- The topics slide has the line "Another 5 topics came from one person
  each."
- The ranking slide has the accent on "Taxes" and "open discussion" in its
  headline only. Its bars are all in the data colour: the user found that
  orange bars confuse.
- The format slide's headline was "The talk stays, and most want discussion
  too". With "Panel discussion" as a row that is not in the accent, it looked
  like a mistake. It is now "Keep the talk, add member discussion". The panel
  still does not count: its speakers talk, and the members listen. The line
  under the chart says "at least one format", because the panel and the
  member formats both have 58% (49 of 84 each, 34 people in both).
- "What we heard" starts with "Taxes and open discussion lead. Different
  levels want different talks."
- The volunteers slide says "might", not "would": 10 of the 14 who might
  present and 22 of the 26 who might help plan said maybe.
- "Aging", not "ageing": the audience is in Boston.
- The write-ins stay on the format slide. The user: two of them ask for a
  talk and then 30 minutes of discussion, midway between the two formats.
- The theme "Loss of a spouse" is now "Newly single", because it covers a
  death and a divorce. The people in it can be in the room, so the name is
  neutral. Rejected: "Planning for a surviving spouse" (a death only) and
  "Suddenly single" (the usual phrase in financial planning, but it can
  sound flip).

## The themes of the struggle questions, 2026-12-26

The user asked for a slide after the format slide with the themes of the 22
real questions, as a share of the 22. It shows no answer, only themes
(`STRUGGLES.themes` in `lib/free-text.ts`). This changes the decision of
2026-11-17 that these answers are on no slide, not even in our own words. Each
theme has three or more people, so it points to no one.

- The counts, judged by hand: the portfolio 11, retiring and drawing down 6,
  estate and gifting 4, a spouse who is not involved in the finances 3.
- A question is in each theme that it names. Four are in two themes: three in
  the portfolio and retiring (they ask how to position or adjust the portfolio
  for retirement, or about asset location and RMDs), and one in the portfolio
  and the spouse. So the four themes cover 20 of the 22.
- The other two are a general one on taxes, and one on advisors and their
  fees. The user left out both themes. Taxes are named in 5 of the 22, always
  with another theme except in that one.
- Also left out by the user: that many of the questions ask how to act in
  one situation, not for an explanation of a topic.
- The user then asked for percentages on the topics slide too. Its bars are now
  shares of the 27 answers, not numbers of people. Both slides give the answers
  as a share of all responses (32% and 26%), where the decision of 2026-11-17
  was to give counts. The topics slide says "of responses", and the new slide
  gives the count too ("22 out of 85"): neither is a share of the membership,
  because the people who answered can be the more engaged ones.
- The line on the format slide that 22 people offered a question is gone: the
  new slide replaces it.

## What the levels have in common, 2026-12-26

The user: to say that beginners and advanced members want different talks
undermines the community, and is wrong. Three or four of the top five talks of
every level are in the top five of all respondents: Foundational 3, Foundations +
intermediate 4, Mostly intermediate 4, Advanced 3. By chance it would be one.
Against the top five of everyone else, without the level's own votes, it is 2,
3, 4 and 3. (Foundational has 7 people, and its third is Taxes, which ties with
six other talks for fifth.) The differences are in a few talks.

- "What we heard" now says that all levels are interested in most of the same
  topics, although a few skew. This replaces "Different levels want different
  talks".
- The two backup slides are now titled "A few talks skew basic or advanced", not
  "Different levels prefer different talks".

## Before the handout went out, 2026-12-26

- The slide with the themes of the struggle questions is now before the format
  slide, not after it: the slides about topics are together, and the format
  slide leads to "What we heard".
- The volunteers slide gives the group's email address. Of the 30 people who
  might present or help plan, 16 left no name and no email.
- "fin" is not in the handout. The slides from the struggle questions on, except
  the format slide, have no handout text: the user finds them clear without it.
- On the level slide, bold stays on the talks that are not in the overall top
  five. Rejected by the user: bold on the shared ones, because most of each list
  would be bold, and the eye still goes to the exceptions.
