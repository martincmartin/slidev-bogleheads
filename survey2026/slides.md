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

Respondents, of {{ respondentCount(survey) }}

<BarChart :items="approachItems(survey)" />

---
top: 5
---

# Most Wanted Talks

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { MAX_INTEREST_SCORE, scoringText, topTalkItems } from './lib/slides.ts'
</script>

Mean score: {{ scoringText() }}

<BarChart :items="topTalkItems(survey, $frontmatter.top)" :max="MAX_INTEREST_SCORE" :digits="1" />

---
top: 5
---

# Most Wanted Talks, by Preferred Level

<script setup lang="ts">
import { survey } from './lib/survey-data.ts'
import { topTalkColumns } from './lib/slides.ts'
</script>

<RankColumns :columns="topTalkColumns(survey, $frontmatter.top)" />
