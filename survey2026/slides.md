---
theme: seriph
title: Boston Bogleheads 2026 Survey Results
# The ratio of the venue's projector: see docs/venue.md.
aspectRatio: 16/10
# The shared theme is light only (../docs/theme.md): the deck does not follow
# the laptop's dark mode.
colorSchema: light
# Offline: Inter and Source Serif 4 come from Fontsource (styles/index.css),
# not from Google. The deck has no monospaced text; Courier New is on macOS
# and Windows.
fonts:
  sans: Inter
  serif: Source Serif 4
  mono: Courier New
  provider: none
favicon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='3' fill='%231c5cab'/%3E%3C/svg%3E"
# The cover layout's default background is an Unsplash Source URL, a
# service that no longer exists. An empty background gives the normal slide.
background: ''
---

<p class="kicker">Boston Bogleheads · 2026 member survey</p>

# Keep the talk, add the <span class="accent">conversation</span>

---

# Most want <span class="accent">depth</span> beyond the basics

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { approachItems, respondentCount } from './lib/slides.ts'
</script>

Preferred level of a talk. Share of all {{ respondentCount(survey) }} who answered the survey.

<PieChart :items="approachItems(survey)" />

<!--
58 of you answered the survey. Thank you. You are probably the more engaged members, so keep that in mind for all of the results. The first question: how deep should a talk go?

[click] 5 of you want mostly the foundations.

[click] 12 want the foundations, then intermediate material.

[click] Half of you, 29, want a brief recap of the basics, then depth.

[click] And 12 want advanced material. So seven in ten of us want depth beyond the basics.
-->

---
top: 5
# The two talks that the headline names, in the accent.
featured: 2
---

# <span class="accent">Taxes and open discussion</span> top the list

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { MAX_INTEREST_SCORE, INTEREST_TICKS, NO_ANSWER_EQUIVALENT, respondentCount, talkExtremes } from './lib/slides.ts'

// Slidev declares $frontmatter in each slide's script setup.
const talks = talkExtremes(survey, $frontmatter.top, $frontmatter.featured)
</script>

Average interest of all {{ respondentCount(survey) }}. No answer counts as {{ NO_ANSWER_EQUIVALENT }}.

<div class="talk-extremes">
  <BarChart :items="talks.top" :max="MAX_INTEREST_SCORE" value-format="none" :ticks="INTEREST_TICKS">
    <template #ruler-label>
      <div class="talk-gap">
        <span v-click="1" class="talk-gap-count">{{ talks.between }} more talks</span>
        <span>Interest in attending:</span>
      </div>
    </template>
  </BarChart>
  <BarChart v-click="1" class="talk-bottom" :items="talks.bottom" :max="MAX_INTEREST_SCORE" value-format="none" />
</div>

<style>
.talk-extremes {
  --chart-heading-size: 17px;
  --chart-description-size: 14px;
  --chart-bar-label-share: 13fr;
  --chart-bar-track-share: 7fr;
  --chart-bar-row-gap: 0.3rem;
  --chart-bar-height: 1.15rem;
  /* Room for the right half of the last tick label, which is centred on its tick. */
  padding-right: 2rem;
}
.talk-gap {
  display: flex;
  justify-content: space-between;
}
.talk-gap-count {
  font-style: italic;
}
.talk-bottom {
  margin-top: 0.5rem;
}
</style>

<!--
Each bar is the average interest in a talk, from "unlikely" to "definitely". Tax planning is first. And second is not a talk at all: the open discussion, where members bring their own questions. So two separate questions in the survey point the same way: you want time to talk with each other. The format slide comes back to that. Withdrawal rates and Roth conversions are a tie for third, and AI and Medicare are close behind: with 58 answers, gaps this small are noise.

[click] At the bottom: annuities, the Boglehead basics, insurance, gold and buying a house. Annuities split the room: 11 of you would definitely come, but 19 are unlikely to. The basics are low because most of the room is past them, not because they do not matter. The next slide shows who does want them.
-->

---
# The six most wanted talks: the sixth is Medicare in the 2026 data.
top: 6
contrasts: 1
# The levels (1 Foundational … 4 Advanced) in the order they appear, one click each.
# The note under the chart appears with level 1, whatever the order.
reveal: [3, 2, 4, 1]
---

# <span class="accent">Three</span> of four levels want the same talks

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { clicksFromOrder } from './lib/charts.ts'
import { peopleText } from './lib/labels.ts'
import { MAX_INTEREST_SCORE, contrastNames, interestByLevel, INTEREST_TICKS } from './lib/slides.ts'
</script>

Average interest of each group in the most wanted talks, and in {{ contrastNames(survey, $frontmatter.top, $frontmatter.contrasts) }}.

<DotPlot
  v-bind="interestByLevel(survey, $frontmatter.top, $frontmatter.contrasts)"
  :max="MAX_INTEREST_SCORE"
  :ticks="INTEREST_TICKS"
  :reveal-order="$frontmatter.reveal">
<template #ruler-label>Interest in attending:</template>
</DotPlot>

<p v-click="clicksFromOrder($frontmatter.reveal, survey.approaches.length)[0]" class="chart-note dot-note">The exception: Foundational ({{ peopleText(survey.approaches[0]?.count ?? 0) }}), who differ most from Advanced.</p>

<style>
.dot-note {
  margin-top: 1rem;
}
</style>

<!--
These are the six most wanted talks overall, and Boglehead Basics. Each dot is the average interest of one group.

[click] The largest group, mostly intermediate, 29 people: taxes at the top, then the open discussion.

[click] Foundations plus intermediate, 12 people, land close to them.

[click] Advanced, 12 people, also put taxes first, and the open discussion ties for second with Medicare and Roth conversions. They rate withdrawal rates and AI a bit lower.

[click] So the three larger groups, nine in ten of us, want much the same talks. Only five people asked for the most foundational level, too few to say much about their order. But they do differ from the advanced members, most of all on the Boglehead basics, which they want more, and on taxes and Roth conversions, which they want less.

On Boglehead Basics the order of the groups flips, Advanced at the left and Foundational at the right: the more advanced the group, the less it wants the basics.

If asked about Medicare: its dots rise with the level, but a pattern that strong comes about one time in ten by chance.
-->

---

# Many other ideas are about <span class="accent">life changes</span>

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { OTHER_TOPICS } from './lib/free-text.ts'
import { otherTopicItems, respondentCount } from './lib/slides.ts'
</script>

Number of people who named each theme. {{ survey.otherTopicsAnswered }} of {{ respondentCount(survey) }} wrote in topics.

<BarChart class="topics-chart" :items="otherTopicItems(OTHER_TOPICS)" />

<style>
.topics-chart {
  --chart-heading-size: 18px;
  --chart-description-size: 14px;
  --chart-bar-row-gap: 0.2rem;
  --chart-bar-height: 1.1rem;
}
</style>

<!--
18 people wrote in other topics. Estate planning is at the top, from five people, only because we left it off the form: we covered it recently, in a two-part talk of five hours. Among the other ideas, no single topic came from more than two people, but many start from a change in life: retiring, early or not, moving to a state with lower taxes, health as we age, and selling a business. The questions that people are struggling with point the same way: several start from a change in life.
-->

---

# The talk stays, and most want <span class="accent">discussion</span> too

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { FORMAT_WRITE_INS, STRUGGLES } from './lib/free-text.ts'
import { peopleText } from './lib/labels.ts'
import { formatAnswered, formatDiscussionShare, formatItems } from './lib/slides.ts'
</script>

Share of the {{ formatAnswered(survey) }} people who answered. Each could choose more than one.

<BarChart :items="formatItems(survey)" value-format="share" :total="formatAnswered(survey)" />

<p v-click class="chart-note format-note">{{ formatDiscussionShare(survey) }} chose a format where members talk with each other.</p>
<div v-click class="chart-note format-note">
  <div>Write-ins ({{ peopleText(FORMAT_WRITE_INS.answered) }}):</div>
  <ul class="disc-list format-ideas">
    <li v-for="idea in FORMAT_WRITE_INS.ideas" :key="idea">{{ idea }}</li>
  </ul>
</div>
<p v-click class="chart-note format-note">{{ peopleText(STRUGGLES.questions) }} offered a question of their own for the group to discuss.</p>

<style>
.format-note {
  margin: 0.8rem 0 0;
}
.format-ideas {
  margin: 0.1rem 0 0;
  line-height: 1.3;
}
</style>

<!--
Nine in ten of us want the talk with a Q&A. That stays the core of the meeting.

[click] But six in ten also want time where members talk with each other: a group discussion of situations you send in anonymously, or an open roundtable.

[click] And the write-ins point the same way. Two of them ask for 30 minutes of Q&A or discussion, not 15: after a 45-minute talk, or after a 1-hour video or talk. The third asks for discussions built on scenarios. So one idea: a talk of 45 to 60 minutes, then 30 minutes of discussion.

[click] 14 of you offered a question of your own to share with the group, and most of you also chose the group discussion. That is enough for an anonymous discussion session. Most of the questions match talks already on the list: asset allocation, Medicare, withdrawals and when to retire, and taxes. Several start from a change in life.
-->

---

# What we heard

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { STRUGGLES } from './lib/free-text.ts'
import { featuredTalks, formatDiscussionShare, formatOptionShare, respondentCount } from './lib/slides.ts'
import { TALK_FORMAT } from './lib/survey-form.ts'
</script>

<ol class="heard">
  <li v-click>Three of the four levels want the same talks, with {{ featuredTalks(survey, 2, 0).map((talk) => talk.shortName).join(' and ') }} at the top.</li>
  <li v-click>Keep the talk ({{ formatOptionShare(survey, TALK_FORMAT) }}), and add time to talk with each other ({{ formatDiscussionShare(survey) }}).</li>
  <li v-click>{{ STRUGGLES.offering }} of {{ respondentCount(survey) }} offered a question or a talk. We're our own best resource.</li>
  <li v-click>Keep posting slides and notes. For those who can't come, and for later.</li>
</ol>

<style>
.heard {
  margin-top: 2.5rem;
  padding-left: 2rem;
  font-size: 1.6rem;
  color: var(--palette-ink);
}
.heard li {
  line-height: 1.35;
}
.heard li + li {
  margin-top: 1.6rem;
}
</style>

<!--
[click] First, what to talk about. Three of the four levels want the same talks, with taxes and the open discussion at the top.

[click] Second, how to meet. Nine in ten want the talk to stay, and six in ten also want time to talk with each other. The write-ins suggest a shorter talk and 30 minutes of discussion.

[click] Third, who. 20 of you offered a question of your own, or to present or lead a discussion. That is 20 possible talks or discussions, from us.

[click] And fourth, what lasts after the meeting. Several of you wrote, without being asked, that you rely on the slides and notes when you cannot come. So presenters: please share your slides.
-->

---

<script setup lang="ts">
import { COMMENTS } from './lib/free-text.ts'
</script>

<PhraseCloud :phrases="COMMENTS.thanks" />

<!--
Many of you used the last box to thank the organizers and the speakers. Thank you, too: for coming, and for answering.

And some of you wrote that the Boglehead approach has worked for you.
-->

---

# Many of you offered to help

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { positiveCount, positiveText, respondentCount } from './lib/slides.ts'
</script>

<div class="volunteer-figures">
  <div
    v-for="figure in [
      { answers: survey.presenting, text: 'would present or lead a discussion' },
      { answers: survey.planning, text: 'would help plan the programs' },
    ]"
    :key="figure.text"
    class="volunteer"
  >
    <div class="volunteer-number">{{ positiveCount(figure.answers) }}</div>
    <div class="volunteer-text">
      of {{ respondentCount(survey) }} {{ figure.text }}
      <span class="volunteer-detail">({{ positiveText(figure.answers) }})</span>
    </div>
  </div>
</div>

<div v-click class="volunteer-note">
  <div class="volunteer-lead">Pick your size:</div>
  <ul class="disc-list volunteer-sizes">
    <li>90-min talk</li>
    <li>45-min talk</li>
    <li>Lead a discussion</li>
    <li>"What I've learned & what I'm wondering"</li>
  </ul>
</div>

<style>
.volunteer-figures {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2.5rem;
  margin-top: 3.5rem;
}
.volunteer {
  display: flex;
  align-items: baseline;
  gap: 1rem;
}
.volunteer-number {
  font-family: var(--font-heading);
  font-size: 6rem;
  font-weight: 600;
  line-height: 1;
  color: var(--palette-accent);
}
.volunteer-text {
  font-size: 1.4rem;
  line-height: 1.3;
  color: var(--palette-ink);
}
.volunteer-detail {
  display: block;
  color: var(--palette-muted);
}
.volunteer-note {
  margin-top: 2.5rem;
  font-size: 1.4rem;
  color: var(--palette-ink);
}
.volunteer-lead {
  font-weight: 600;
}
.volunteer-sizes {
  margin: 0.3rem 0 0;
}
.volunteer-sizes li {
  line-height: 1.4;
}
</style>

<!--
Thank you to everyone who said yes or maybe. And 16 of you would help plan the programs, with 14 more happy to suggest ideas. The organizers will follow up.

[click] Several of you wrote that you have learned a lot and want to give back, but do not know enough to give a talk. You probably are not alone. A talk does not have to be 90 polished minutes. It can be 45. You can lead a discussion: that takes a good question, not expertise. Or share what you have learned and what you still wonder about: what would you tell your younger self, before your first meeting? And if you are busy now, we will check in again next year.
-->
