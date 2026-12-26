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
# The handout: one page for each slide, at its last click.
addons:
  - handout
defaults:
  handoutPages: last
favicon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='3' fill='%231c5cab'/%3E%3C/svg%3E"
# The cover layout's default background is an Unsplash Source URL, a
# service that no longer exists. An empty background gives the normal slide.
background: ''
---

<p class="kicker">Boston Bogleheads · 2026 member survey</p>

# Keep the talk, add the <span class="accent">conversation</span>

<!-- handout

Thanks to all of you who took time to answer the survey. The biggest theme is
that people want discussions among the audience, be it open discussions, themed
discussions or shorter presentations followed by half-hour discussions.

-->

<!--
- open discussions
- themed discussions
- shorter talks with longer discussions
-->

---

# Most want <span class="accent">depth</span> beyond the basics

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { approachItems, respondentCount } from './lib/slides.ts'
</script>

Preferred level of a talk. Share of all {{ respondentCount(survey) }} who answered the survey.

<PieChart :items="approachItems(survey)" />

<!-- handout

85 of you answered the survey. Thank you. You are probably the more engaged
members, so keep that in mind for all of the results. The first question is what
experience levels our talks should cover, from basic to intermediate to
advanced.

[click] 7 of you want mostly the foundations.

[click] 17 want the foundations, then intermediate material.

[click] Half of you, 44, want a brief recap of the basics, then depth.

[click] And 17 want advanced material.

-->

<!--
85 answered survey.
-->

---
top: 5
---

# <span class="accent">Taxes</span> and <span class="accent">open discussion</span> top the list

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { MAX_INTEREST_SCORE, INTEREST_TICKS, NO_ANSWER_EQUIVALENT, respondentCount, talkExtremes } from './lib/slides.ts'

// Slidev declares $frontmatter in each slide's script setup.
const talks = talkExtremes(survey, $frontmatter.top)
</script>

Average interest of all {{ respondentCount(survey) }}. A talk left blank counts as "{{ NO_ANSWER_EQUIVALENT }}".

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

<!-- handout

Each bar is the average interest in a topic, from "unlikely" to attend to
"definitely". Tax planning is first. The biggest takeaway is that second is not
a topic at all, but rather open discussion. Withdrawal rates and Roth
conversions tie for third, and AI is fifth, with RMDs, cybersecurity and
Medicare right behind it.

[click] At the bottom: charitable giving, annuities, insurance, gold and buying
a house. Annuities split the room, as 15 of you would definitely come, but 25
are unlikely to. REITs and the Boglehead basics are just above these five.

-->

<!--
speaker notes.
-->

---
top: 5
# A page for each highlight: the second click takes the first one away.
handoutPages: [1, 2]
---

# Top five talks <span class="accent">by level</span>

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { peopleText } from './lib/labels.ts'
import { favoritesByLevel } from './lib/slides.ts'
import { ROTH_CONVERSIONS, WITHDRAWAL_RATES } from './lib/survey-form.ts'

// One click for each.
const highlights = [ROTH_CONVERSIONS, WITHDRAWAL_RATES]
</script>

<div class="favorites">
  <div v-for="list in favoritesByLevel(survey, $frontmatter.top, highlights)" :key="list.name" class="favorites-level" :style="{ borderColor: list.color }">
    <div class="favorites-name">{{ list.name }}</div>
    <div>{{ peopleText(list.count) }}</div>
    <div v-for="(talks, part) in [list.favorites, list.others]" :key="part" class="favorites-talks">
      <template v-for="talk in talks" :key="talk.label">
        <span class="favorites-rank">{{ talk.rank }}.</span>
        <span :class="{ 'favorites-distinct': talk.distinct }">
          <span v-if="talk.highlightClick > 0" v-click="talk.highlightClick" class="favorites-highlight">{{ talk.label }}</span>
          <template v-else>{{ talk.label }}</template>
        </span>
      </template>
    </div>
  </div>
  <div class="favorites-key">non-bold: Global top five from previous slide<br><b>bold: Not in the global top five</b></div>
</div>

<style>
.favorites {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  column-gap: 1.25rem;
  margin-top: 1.5rem;
  font-size: 18px;
  line-height: 1.25;
}
.favorites-level {
  border-top: 6px solid;
  padding-top: 0.4rem;
}
/* A highlight shows only on its own click. Before and after it, the talk looks like the others. */
.favorites-highlight.slidev-vclick-hidden {
  opacity: 1 !important;
}
.favorites-highlight.slidev-vclick-current {
  color: var(--palette-accent);
}
/* At the bottom left of the slide: the values are the slide's padding. */
.favorites-key {
  position: absolute;
  bottom: 2.5rem;
  left: 3.5rem;
}
.favorites-name {
  min-height: 2.5em;
  font-weight: 600;
}
.favorites-talks {
  display: grid;
  grid-template-columns: 1.6em 1fr;
  gap: 0.5rem 0.4em;
  margin-top: 1rem;
}
/* Between a level's own top talks and the rest of the overall top talks. */
.favorites-talks + .favorites-talks {
  margin-top: 0.7rem;
  border-top: 2px dashed var(--palette-neutral);
  padding-top: 0.7rem;
}
.favorites-rank {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.favorites-distinct {
  font-weight: 600;
}
</style>

<!-- handout

Are those who are new to Bogleheads typically interested in different topics
than our more advanced members? On this slide, each column lists the top five
requested by a given level. Any talks in the global top five, i.e. the ones from
the previous slide, that didn't make a given level's top five are shown under
it.

The four levels had much in common. The global top five filled three or four of
each level's top five. However, there were some differences.

[click] Roth conversions were the second most anticipated out of all 25 topics
for those preferring advanced talks, but twentieth for those preferring
foundational and accessible talks.

[click] On the other hand, Safe Withdrawal Rates was the single most anticipated
topic for those preferring foundational and accessible talks, but came
fourteenth for those preferring advanced talks.

-->

<!--
speaker notes
-->

---

# Many other ideas are about <span class="accent">life changes</span>

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { OTHER_TOPICS } from './lib/free-text.ts'
import { otherTopicItems, respondentShare } from './lib/slides.ts'
</script>

Share of the {{ OTHER_TOPICS.answered }} answers ({{ respondentShare(survey, OTHER_TOPICS.answered) }} of responses). An answer can fall into more than one group.

<BarChart class="topics-chart" :items="otherTopicItems(OTHER_TOPICS)" value-format="share" :total="OTHER_TOPICS.answered" />

<p class="chart-note topics-note">Another {{ OTHER_TOPICS.singles }} topics came from one person each.</p>

<style>
.topics-chart {
  --chart-heading-size: 18px;
  --chart-description-size: 14px;
  --chart-bar-row-gap: 0.35rem;
  --chart-bar-height: 1.1rem;
}
.topics-note {
  margin: 0.8rem 0 0;
}
</style>

<!-- handout

27 people wrote in other topics. Estate planning is at the top, from seven
people, only because we left it off the form. We covered it recently, in a
two-part talk of five hours. Next is health and aging, from four people. No
other topic came from more than two, but many start from a change in life:
retiring, early or not, becoming single after a death or divorce, and moving to
a state with lower taxes.

-->

<!--
speaker notes
-->

---

# Topics you are <span class="accent">currently struggling with</span>

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { STRUGGLES } from './lib/free-text.ts'
import { respondentCount, respondentShare, struggleItems } from './lib/slides.ts'
</script>

{{ respondentShare(survey, STRUGGLES.questions) }} of you ({{ STRUGGLES.questions }} out of {{ respondentCount(survey) }}) provided a topic. Bars are shares of those {{ STRUGGLES.questions }}. Some fit two groups.

<BarChart :items="struggleItems(STRUGGLES)" value-format="share" :total="STRUGGLES.questions" />

<!-- handout



-->

<!--
speaker notes
-->

---

# Keep the talk, add <span class="accent">member discussion</span>

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { FORMAT_WRITE_INS } from './lib/free-text.ts'
import { peopleText } from './lib/labels.ts'
import { formatAnswered, formatDiscussionShare, formatItems } from './lib/slides.ts'
</script>

Share of the {{ formatAnswered(survey) }} people who answered. Each could choose more than one.

<BarChart :items="formatItems(survey)" value-format="share" :total="formatAnswered(survey)" />

<p v-click class="chart-note format-note">{{ formatDiscussionShare(survey) }} chose at least one format where members talk with each other.</p>
<div v-click class="chart-note format-note">
  <div>Write-ins ({{ peopleText(FORMAT_WRITE_INS.answered) }}):</div>
  <ul class="disc-list format-ideas">
    <li v-for="idea in FORMAT_WRITE_INS.ideas" :key="idea">{{ idea }}</li>
  </ul>
</div>

<style>
.format-note {
  margin: 0.8rem 0 0;
}
.format-ideas {
  margin: 0.1rem 0 0;
  line-height: 1.3;
}
</style>

<!-- handout

Nine in ten of us want the talk with a Q&A. That stays the core of the meeting.

[click] But nearly six in ten also want time where members talk with each other:
a group discussion of situations you send in anonymously, or an open roundtable.

[click] All three write-ins wanted more discussion as well. Two wanted a shorter
talk followed by extended discussions, and a third wanted scenario-based
discussions.

-->

<!--
speaker notes
-->

---

# What we <span class="accent">heard</span>

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { STRUGGLES } from './lib/free-text.ts'
import { respondentCount, respondentShare } from './lib/slides.ts'
</script>

<ol class="heard">
  <li v-click>Most of you want more discussion: individual situations, open roundtables, and longer Q&A after talks.</li>
  <li v-click>People of all levels are interested in most of the same topics, although a few topics skew more basic or advanced.</li>
  <li v-click>{{ respondentShare(survey, STRUGGLES.offering) }} ({{ STRUGGLES.offering }} of {{ respondentCount(survey) }}) offered a question or a talk. We're our own best resource.</li>
  <li v-click>We'll organize open discussions and topic-led discussions, as well as the most requested talks.</li>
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

<!-- handout



-->

<!--
speaker notes
-->

---

<script setup lang="ts">
import { COMMENTS } from './lib/free-text.ts'
</script>

<PhraseCloud :phrases="COMMENTS.thanks" />

<!--
Many of you used the last box to thank the organizers and the speakers. Thank
you, too: for coming, and for answering.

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
      { answers: survey.presenting, text: 'might present or lead a discussion' },
      { answers: survey.planning, text: 'might help plan the programs' },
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

<div class="volunteer-note">If you gave us your name and email, we’ll be in touch. If you didn’t, write to us at bogleheadsboston@gmail.com.</div>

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
  margin-top: 2.5rem;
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
  margin-top: 1.8rem;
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
Thank you to everyone who said yes or maybe. And 26 of you might help plan the
programs, with 20 more happy to suggest ideas. The organizers will follow up.

[click] Several of you wrote that you have learned a lot and want to give back,
but do not know enough to give a talk. You probably are not alone. A talk does
not have to be 90 polished minutes. It can be 45. You can lead a discussion:
that takes a good question, not expertise. Or share what you have learned and
what you still wonder about: what would you tell your younger self, before your
first meeting? And if you are busy now, we will check in again next year.
-->

---
layout: center
class: fin
handoutHidden: true
---

# fin

<!--
speaker notes
-->

---
# A backup slide, after the end.
handoutHidden: true
# The seven most wanted talks: in the 2026 data, the sixth and the seventh tie exactly.
top: 7
contrasts: 1
---

# A few talks skew <span class="accent">basic or advanced</span>

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { peopleText } from './lib/labels.ts'
import { MAX_INTEREST_SCORE, interestPanels, INTEREST_TICKS } from './lib/slides.ts'

// Here, not in the text: Markdown makes a link of "survey.approaches.at".
const [least, most] = [survey.approaches[0], survey.approaches.at(-1)].map((level) => peopleText(level?.count ?? 0))
</script>

Average interest at each level, from Foundational ({{ least }}) to Advanced ({{ most }}).

<LineGrid
  class="level-lines"
  :panels="interestPanels(survey, $frontmatter.top, $frontmatter.contrasts)"
  :max="MAX_INTEREST_SCORE"
  :ticks="INTEREST_TICKS"
  :ends="['Foundational', 'Advanced']" />

<style>
.level-lines {
  --chart-heading-size: 17px;
}
</style>

<!-- handout



-->

<!--
speaker notes
-->

---
# A backup slide, after the end: the same talks as on the slide with the line charts.
handoutHidden: true
top: 7
contrasts: 1
# The levels (1 Foundational … 4 Advanced) in the order they appear, one click each.
# The dots of the two end levels are joined on a click of their own, right after them.
reveal: [1, 2, 3, 4]
---

# A few talks skew <span class="accent">basic or advanced</span>

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { MAX_INTEREST_SCORE, interestByLevel, INTEREST_TICKS } from './lib/slides.ts'
</script>

Average interest of each group, from the talk that skews most advanced to the most basic.

<DotPlot
  v-bind="interestByLevel(survey, $frontmatter.top, $frontmatter.contrasts)"
  :max="MAX_INTEREST_SCORE"
  :ticks="INTEREST_TICKS"
  :reveal-order="$frontmatter.reveal">
<template #ruler-label>Interest in attending:</template>
</DotPlot>

<!--
speaker notes
-->
