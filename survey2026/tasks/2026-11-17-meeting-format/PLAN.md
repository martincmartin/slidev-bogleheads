# Plan: show the answers to the meeting format question

Status: done, 2026-11-17. Slide "Meeting Format".

## Question

"Format: How would you prefer our meetings to be structured? Select all you
prefer, you can select more than one." The user asked how best to show it,
and what conclusion to draw.

## Input

`survey.csv` with SHA-256
`52a3dad4ffe980fe7e5f91dcfa943a7e4aa4c58980b064f4d18300bfc0302418`, 53
respondents, 52 answered. Counts from `data/summary.json`
(`formatChoices`, `formatWriteIns`); the numbers below are from this CSV.

- Presentation of 60 to 90 minutes and 15 minutes of Q&A: 47 (90%).
- Panel discussion with several speakers: 30 (58%).
- Group discussion of personal situations or anonymous topics: 27 (52%).
- Informal member discussion or open roundtable: 21 (40%).
- Presentation only: 11. A discussion option where members talk with each
  other (the group discussion or the roundtable): 31 (60%). With the panel
  too: 40 (77%).
- Write-ins: 3 people. Summarised in our own words (the user agreed to the
  wording): a shorter talk with a longer Q&A (45 minutes and 30); a video,
  then discussion (with a 1-hour talk and 30 minutes of Q&A); discussions
  based on scenarios. The person who wrote in a 45-minute talk did not tick
  the standard presentation. A first count split one write-in at its comma
  and gave 4 write-ins: the answers are now parsed by option text.

## Decisions

- The panel does not count as a discussion option: speakers talk, and the
  members listen. The flag is `discussion` in `FORMAT_OPTIONS`
  (`lib/survey-form.ts`).
- Shares are of the people who answered, not of the sum of the bars
  (`BarChart` `total`).
- Not by level: the groups are small (5 to 25).

## Options

1. Bars of the share for each option, then on clicks the share that chose
   member discussion and the write-ins. Chosen.
2. One stacked bar of the combinations (presentation only, both, no
   presentation). Clean, but hides which discussion format.
3. A chart of every combination (UpSet). Too detailed for the audience.

## Conclusion (narration)

Keep the presentation as the core, and add discussion: 90% want the
presentation, and 60% also want members to talk with each other. The
write-ins suggest a shorter talk (45 to 60 minutes) and a longer discussion
(30 minutes).

## The struggling-with question, 2026-11-17

"Is there a financial topic or question that you are currently struggling
with that you would be willing to share with the group?" 14 answers: 11
real topics or questions (the user agreed), 1 remark that is not a
question, 2 non-answers. Read once, in a random order, with no other
column; no answer text is copied here.

- Not on a slide, not even in our own words: the question asks for
  personal situations, and some answers name family matters that people in
  the room could recognise. The organisers get the answers privately, as
  material for an anonymous discussion session.
- On the slide, a third click: the number of people who offered a
  question (`STRUGGLES` in `lib/free-text.ts`).
- Aggregates, for the speaker notes: 11 of 53 (about one in five) offered
  a question; 7 of the 11 also chose the group discussion format. About 6
  of the 11 match talks on the form (Asset Allocation, Medicare, Withdrawal
  Rates, Taxes). Several start from a change in life. Estate planning: 2
  here and 5 in the other-topics question, 6 different people in all.
- Themes (an answer can be in two): the portfolio, 3 to 4; family and
  money, 3 (kept out of all that the audience sees); estate planning, 2;
  retiring before 65, 2; health insurance around 65, 2 (the user's
  grouping: Medicare, and state coverage before Medicare); taxes, 2. The
  user's second grouping (which account or vehicle to use) was judged loose:
  its two answers are about different decisions.
- Not used: none of the 11 are Advanced members. With these numbers that
  can be chance, and it points at a group.

## Later changes

- 2026-11-17: the user asked for the lengths in the write-ins on the
  slide: the 30 minutes of Q&A or discussion matters, and so do the
  lengths of the talk and the video. The lines are now "45-minute talk,
  then 30 minutes of Q&A", "1-hour video or talk, then 30 minutes of
  discussion" and "Discussions based on scenarios". The second write-in
  names both a video with discussion and a 1-hour presentation with 30
  minutes of Q&A, so its line says "video or talk".

## Volunteers, 2026-11-17

"Would you be interested in presenting on or leading a discussion about a
financial topic?": 3 yes, 6 maybe, 40 no, 4 no answer. 9 of 53 (17%); the
user first counted 6, then agreed on 9. "Do you know someone who might be
interested in presenting …?": 50 no, 3 no answer.

- Slide "Volunteers", before "Questions?": a large number with the yes and
  maybe counts, then on a click that no one knew an outside speaker. The
  user chose this over a line on the full format slide, or notes only.
- Kept off the slides: the topics that volunteers offered (one could be
  recognised: a volunteer has presented that topic before), and the levels
  of the volunteers. The organisers get the names and topics privately,
  from the CSV.
- Aggregates for the notes: the offered topics include one of the five
  most wanted talks and one other talk on the form. 3 of the 9 also
  offered a question they struggle with. Format ideas among the topic
  answers: a book discussion, and the former "personal insights" sessions
  where members shared their portfolios (from someone who did not
  volunteer).
- 2026-11-17: the user removed the line that no one knew an outside
  speaker ("not interesting enough"). The know-someone question is no
  longer counted.

## What We Heard, 2026-11-17

The user asked for the insight over the free-text, format and presenting
questions. Answer: members want to learn from each other, not only from a
speaker, and the group has what it needs. 17 of 53 offered a real question
or to present (11 questions, 9 volunteers, 3 both); 37 of 53 offered
something or chose a member-discussion format. Open Discussion is the
second most wanted talk. Caution: the respondents are probably the more
engaged members, and this is a reading of several answers, not a test.

A closing slide, "What We Heard", before "Questions?": one line for each
point, one click each. The user removed a fourth line, "One gap: estate
planning". Estate planning was on the list of talks before, and was taken
off because a recent two-part talk of five hours covered it; the topics
slide discusses it. The 17 is a judgement (which struggle answers are real
questions), so it is in `STRUGGLES` in `lib/free-text.ts`, checked against
the struggle answers and the volunteers.

- Correction: earlier notes and this task called estate planning a need
  that no talk covers. It is not on the 2026 form, but the group covered it
  recently. The speaker notes now say so.
- 2026-11-17: the user: the respondents may be the more engaged members,
  so "one in three of us is ready to help" says too much. The slides and
  notes now give counts ("17 of 53", "17 possible talks or discussions"),
  not shares of the membership. The talk's title is now "Keep the Talk,
  Add the Conversation", with "Boston Bogleheads 2026 Survey Results" as
  its subtitle.
- 2026-11-17: "Volunteers" is a call to action, so it is now the last
  slide, and the "Questions?" slide is gone: questions come while the call
  to action is on the screen. The order of the end is "What We Heard", the
  cloud of thanks, "Volunteers", then the backup.
- 2026-11-17: the user asked to add "Would you be willing to help plan
  Boston Bogleheads' quarterly financial education programs?", not as a
  slide of its own. 3 yes, 10 maybe (13; 26% of the 50 who answered, 25%
  of 53), 13 "No, but I'm happy to suggest ideas", 24 no, 3 no answer. 6
  of the 13 would also present; 16 would do one or both. "Volunteers" now
  shows two figures side by side, both out of 53 like the rest of the deck.
  The 13 with ideas are in the speaker notes.
- 2026-11-17: the user: the option "Group discussion of personal situations
  or topics submitted anonymously" means that members send in a situation
  anonymously, and the group discusses it. The other way is that a member
  presents their own situation to the group. The notes now say "a group
  discussion of situations you send in anonymously". The struggle question
  has the same two readings: "share with the group" can mean "write it in
  this survey" or "say it at a meeting". The contact question names
  presenting, leading a discussion and program planning, not the struggle
  question. Aggregates from this CSV: 0 of the 8 who wrote a question but
  did not say yes or maybe to presenting or planning gave contact details,
  against 9 of the 16 who said yes or maybe to one of them (hypergeometric
  $p \approx 0.009$, a comparison chosen after the data was seen, so
  suggestive only). 5 of the 10 planning "Maybe -- I'd like to learn more"
  gave no contact details.
- 2026-11-17: the user asked for assertion titles on each slide that shows
  a result. "What We Heard" keeps its title: its four items are the
  assertions. The level pie has a subtitle with the number of respondents.
  The pie and the most and least wanted talks have speaker notes. They say
  that "Open Discussion" is the second most wanted talk, so the topic and
  format questions agree. They also say that ranks 3 to 5 are a tie, and
  why the basics are near the bottom. The Volunteers notes now say only
  "The organizers will follow up": the respondents had a chance to give
  contact details.
- 2026-11-18: the CSV `b9008b1e…` (56 responses) adds two struggle answers,
  both real questions (retirement tax optimisation; the transition to
  retirement), from respondents who would not present: questions 13,
  offering 19. No new format write-in. Shares: the talk 91%, a discussion
  format 62%. Of the 16 struggle answers, 10 come from people who chose the
  group discussion, so "most" of the 13 questions still holds. Planning:
  15 would help plan (yes or maybe), 13 more would suggest ideas.
- 2026-11-19: the CSV `23b85cb7…` (57 responses) adds one respondent who
  answers yes to presenting, offers a real question (the move from work to
  retirement), would maybe help plan, and ticks the panel and the
  roundtable but not the talk. No new format write-in. Questions 14,
  volunteers 10, both 4, offering 20. Shares: the talk 89% (50 of 56), a
  discussion format 63% (35). At least 8 of the 14 questions come from
  people who chose the group discussion, so "most" holds. Planning: 16
  would help plan, 13 more would suggest ideas.
- 2026-11-20: the CSV `0b19c63d…` (58 responses) adds one respondent who
  answers no to presenting, offers no question, would suggest ideas but not
  help plan, and ticks the talk, the panel and the group discussion. No new
  format write-in. Questions 14, volunteers 10, offering 20. Shares: the
  talk 89% (51 of 57), a discussion format 63% (36). "Most" of the 14
  questions still come from people who chose the group discussion.
  Planning: 16 would help plan, 14 more would suggest ideas. The pie's
  percentages now add up to 101%; the user keeps them rounded each on its
  own (`docs/charts.md`).
- 2026-12-25: the CSV `04e6a006…` (85 responses): shares, struggle answers
  and volunteers counted again: `tasks/2026-12-25-late-responses/PLAN.md`.
- 2026-12-25: the slide's headline is now "Keep the talk, add member
  discussion", so that it is clear why the panel is not in the accent:
  `tasks/2026-12-25-late-responses/PLAN.md`.
- 2026-12-26: the user put the themes of the struggle questions, with their
  shares, on a slide of their own after the format slide. The answers stay off
  the slides: `tasks/2026-12-25-late-responses/PLAN.md`.
