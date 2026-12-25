# Plan: show the answers to "Any other comments/feedback?"

Status: done, 2026-11-17. A cloud of thanks after "What We Heard", and a
click on "Volunteers".

## Input

`survey.csv` with SHA-256
`52a3dad4ffe980fe7e5f91dcfa943a7e4aa4c58980b064f4d18300bfc0302418`, 53
respondents, 17 answered. Read once, in a random order, with no other
column. Only short, generic phrases are copied (the user agreed to quote
them); no other answer text is copied here.

## Themes (an answer can be in two)

- Thanks and praise: about 10.
- The posted slides and notes matter, mostly to those who cannot come,
  also as a reference later: 4.
- Cannot come as often as they would like (distance, schedule, travel): 4.
- Would like to help, but not now or not as a presenter: 4. Only 1 of the
  4 is among the 9 volunteers.
- Success stories of the Boglehead approach: 2.
- Cybersecurity: 2 (a high priority). It ranks 12th of 25.

## Decisions

- The user asked for an animation of thanks that fills the screen. Phrases
  in `COMMENTS.thanks` (`lib/free-text.ts`), shown by
  `components/PhraseCloud.vue`. "Very important", from the user's first
  list, is left out: it was about the January topic, not the group.
- The user asked to use, on "Volunteers", a comment from someone who
  wants to give back but does not feel ready to present, without calling
  out its writer: many may feel the same. A click says that
  leading a discussion, or what you would tell your younger self, is
  enough. The speaker notes say so, and that we will check in next year.
- The materials, attendance and success-story themes are in the speaker
  notes of the cloud slide, in our own words. Cybersecurity is a note for
  the organisers only.
- Recordings were not asked about in the survey: a question for the
  organisers, not a finding.

## Later changes

- 2026-11-17: the user agreed to two more uses. "What We Heard" has a
  fourth line, "Keep posting the slides and notes: they reach those who
  can't come", with no number: it came up unprompted in 4 of 17 comments,
  and a count next to the measured shares would mislead. The cloud has one
  more phrase, "Comfortable, thanks to Boglehead principles", close to the
  words of a success story. The other success story stays off the
  slides.
- 2026-11-17: the user found the Volunteers click too long, in full
  sentences, and asked for a brief style. It is now "Pick your size:" and a
  list: 90-min talk; 45-min talk; Lead a discussion; "What I've learned &
  what I'm wondering". The younger-self idea is in the speaker notes.
- 2026-11-17: the user asked the fourth "What We Heard" line to say also
  that the slides are good reference later, on one line: "Keep posting
  slides and notes: for those who can't come, and for later."
- 2026-11-17: the speaker notes are in the built deck, which is public when
  it is deployed. So the notes no longer retell single answers: four
  places now give a theme of several answers instead (for example "some of
  you wrote that the Boglehead approach has worked for you"). `docs/survey-data.md` now applies the
  free-text rules to the notes.
- 2026-11-18: the CSV `b9008b1e…` adds one comment, a thank-you that praises
  the organisers' work. The user agreed to quote "Fantastic job!" from it:
  the cloud now has ten phrases.
- 2026-12-25: the CSV `04e6a006…` (85 responses, 24 comments): themes
  counted again. The cloud's phrases are unchanged: `tasks/2026-12-25-late-responses/PLAN.md`.
