---
theme: seriph
title: Bogleheads Survey Summary 2026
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

# Preferred Level

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { approachItems, respondentCount } from './lib/slides.ts'
</script>

Share of the {{ respondentCount(survey) }} respondents

<BarChart :items="approachItems(survey)" value-format="share" />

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
top: 5
---

# Most Wanted Talks, by Preferred Level

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { topTalkColumns } from './lib/slides.ts'
</script>

<RankColumns :columns="topTalkColumns(survey, $frontmatter.top)" />
