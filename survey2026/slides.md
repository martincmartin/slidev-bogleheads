---
theme: seriph
title: Bogleheads Survey Summary 2026
# The venue's projector is 1920 × 1200: see docs/venue.md.
aspectRatio: 16/10
---

# Bogleheads Survey 2026

Summary of the member survey

---

# Preferred Level

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { approachItems } from './lib/slides.ts'
</script>

<PieChart :items="approachItems(survey)" />

---
# The levels in the order they appear, one click each.
reveal: [1, 2, 3, 4]
---

# Preferred Level

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { approachItems, respondentCount } from './lib/slides.ts'
</script>

Share of the {{ respondentCount(survey) }} respondents

<BarChart :items="approachItems(survey)" value-format="share" :reveal-order="$frontmatter.reveal" />

---
top: 5
---

# Most and Least Wanted Talks

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { MAX_INTEREST_SCORE, interestTicks, noAnswerEquivalent, respondentCount, talkExtremes } from './lib/slides.ts'

// Slidev declares $frontmatter in each slide's script setup.
const talks = talkExtremes(survey, $frontmatter.top)
</script>

Mean interest of the {{ respondentCount(survey) }} respondents. No answer counts as {{ noAnswerEquivalent() }}.

<div class="talk-extremes">
  <BarChart :items="talks.top" :max="MAX_INTEREST_SCORE" value-format="none" :ticks="interestTicks()">
    <template #ruler-label>
      <div class="talk-gap">
        <span v-click="1" class="talk-gap-count">{{ talks.between }} more talks</span>
        <span>Interest in attending</span>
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

---
# The six most wanted talks: the sixth is Medicare in the 2026 data.
top: 6
contrasts: 1
# The levels (1 Foundational … 4 Advanced) in the order they appear, one click each.
# The note under the chart appears with level 1, whatever the order.
reveal: [3, 2, 4, 1]
---

# Three of Four Levels Want the Same Talks

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { clicksFromOrder } from './lib/charts.ts'
import { peopleText } from './lib/labels.ts'
import { MAX_INTEREST_SCORE, contrastNames, interestByLevel, interestTicks } from './lib/slides.ts'
</script>

Mean interest of each group in the most wanted talks, and in {{ contrastNames(survey, $frontmatter.top, $frontmatter.contrasts) }}.

<DotPlot
  v-bind="interestByLevel(survey, $frontmatter.top, $frontmatter.contrasts)"
  :max="MAX_INTEREST_SCORE"
  :ticks="interestTicks()"
  :reveal-order="$frontmatter.reveal"
/>

<p v-click="clicksFromOrder($frontmatter.reveal, survey.approaches.length)[0]" class="dot-note">The exception: Foundational ({{ peopleText(survey.approaches[0]?.count ?? 0) }}), who differ most from Advanced.</p>

<style>
.dot-note {
  margin-top: 1rem;
  font-size: var(--chart-heading-size);
  color: var(--chart-ink);
}
</style>

<!--
These are the six most wanted talks overall, and Boglehead Basics. Each dot is the average interest of one group.

[click] The largest group, mostly intermediate, 26 people: taxes at the top, then the open discussion.

[click] Foundations plus intermediate, 11 people, land close to them.

[click] Advanced, 11 people, agree on the top three. They rate withdrawal rates and AI a bit lower.

[click] So the three larger groups, almost 90% of us, want much the same talks. Only five people asked for the most foundational level, too few to say much about their order. But they do differ from the advanced members, most of all on the Boglehead basics and withdrawal rates.

If asked about Medicare: its dots rise with the level, but a pattern that strong comes about one time in six by chance.
-->

---

# Topics You Added

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { OTHER_TOPICS } from './lib/free-text.ts'
import { otherTopicItems, respondentCount } from './lib/slides.ts'
</script>

Number of people who named each theme. {{ survey.otherTopicsAnswered }} of the {{ respondentCount(survey) }} respondents wrote in topics.

<BarChart :items="otherTopicItems(OTHER_TOPICS)" />

<p class="topics-note">Also {{ OTHER_TOPICS.singleTopics }} topics that one person each named.</p>

<style>
.topics-note {
  margin-top: 1.5rem;
  font-size: var(--chart-description-size);
  color: var(--chart-ink-muted);
}
</style>

<!--
16 people wrote in other topics. One theme stands out: estate planning, from five people. Wills, trusts and passing on wealth are not one of the talks on the form, so estate planning is a candidate for a future talk. It came up again among the questions people are struggling with: 6 people in all.
-->

---

# Meeting Format

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { FORMAT_WRITE_INS, STRUGGLES } from './lib/free-text.ts'
import { peopleText } from './lib/labels.ts'
import { formatAnswered, formatDiscussionShare, formatItems } from './lib/slides.ts'
</script>

Share of the {{ formatAnswered(survey) }} people who answered. Each could choose more than one.

<BarChart :items="formatItems(survey)" value-format="share" :total="formatAnswered(survey)" />

<p v-click class="format-note">{{ formatDiscussionShare(survey) }} chose a format where members talk with each other.</p>
<div v-click class="format-note">
  <div>Write-ins ({{ peopleText(FORMAT_WRITE_INS.count) }}):</div>
  <ul class="format-ideas">
    <li v-for="idea in FORMAT_WRITE_INS.ideas" :key="idea">{{ idea }}</li>
  </ul>
</div>
<p v-click class="format-note">{{ peopleText(STRUGGLES.questions) }} offered a question of their own for the group to discuss.</p>

<style>
.format-note {
  margin: 0.8rem 0 0;
  font-size: var(--chart-heading-size);
  color: var(--chart-ink);
}
.format-ideas {
  margin: 0.1rem 0 0;
  padding-left: 1.5rem;
  list-style: disc;
  line-height: 1.3;
}
</style>

<!--
Nine in ten of us want the talk with a Q&A. That stays the core of the meeting.

[click] But six in ten also want time where members talk with each other: a group discussion of our own situations, or an open roundtable.

[click] And the write-ins point the same way. Two of them ask for 30 minutes of Q&A or discussion, not 15: after a 45-minute talk, or after a 1-hour video or talk. The third asks for discussions built on scenarios. So one idea: a talk of 45 to 60 minutes, then 30 minutes of discussion.

[click] About one in five of us offered a question of their own to share with the group, and most of them also chose the group discussion. That is enough for an anonymous discussion session. Most of the questions match talks already on the list: asset allocation, Medicare, withdrawals and when to retire, and taxes. Several start from a change in life. The one need that no talk covers is estate planning.
-->

---

# Volunteers

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { positiveCount, positiveText, respondentCount } from './lib/slides.ts'
</script>

<div class="volunteer">
  <div class="volunteer-number">{{ positiveCount(survey.presenting) }}</div>
  <div class="volunteer-text">
    of the {{ respondentCount(survey) }} respondents would present or lead a discussion
    <span class="volunteer-detail">({{ positiveText(survey.presenting) }})</span>
  </div>
</div>

<p v-click class="volunteer-note">
  <template v-if="positiveCount(survey.knowSomeone) === 0">No one knew an outside speaker to invite.</template>
  <template v-else>{{ positiveCount(survey.knowSomeone) }} knew someone outside who might present.</template>
</p>

<style>
.volunteer {
  display: flex;
  align-items: baseline;
  gap: 1.5rem;
  margin-top: 4rem;
}
.volunteer-number {
  font-size: 7rem;
  font-weight: 700;
  line-height: 1;
  color: var(--chart-ink);
}
.volunteer-text {
  font-size: 1.6rem;
  line-height: 1.3;
  color: var(--chart-ink);
}
.volunteer-detail {
  display: block;
  color: var(--chart-ink-muted);
}
.volunteer-note {
  margin-top: 3rem;
  font-size: var(--chart-heading-size);
  color: var(--chart-ink);
}
</style>

<!--
Thank you to everyone who said yes or maybe. The organisers will follow up with each of you.

[click] We can't count on outside speakers, so the talks come from us. If you said no, but would try a short talk or lead one discussion, tell us.
-->

---
layout: center
---

# Questions?

---
# Backup, for questions: the talks that the level charts leave out.
top: 2
contrasts: 1
---

# How Each Level Rates All 25 Talks

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { MAX_INTEREST_SCORE, interestTicks, levelStrips } from './lib/slides.ts'
</script>

Each dot is one talk: the mean interest of the group in it.

<StripPlot
  v-bind="levelStrips(survey, $frontmatter.top, $frontmatter.contrasts)"
  :max="MAX_INTEREST_SCORE"
  :ticks="interestTicks()"
/>
