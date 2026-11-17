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
