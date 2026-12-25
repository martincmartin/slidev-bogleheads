# The line grid, as it was in the deck

The slide, and the code that it used in `lib/charts.ts` and `lib/slides.ts`,
with `LineGrid.vue` in `components/`.

````md
---
# The same talks as on the slide before.
top: 7
contrasts: 1
---

# <span class="accent">Withdrawal rates or Roth?</span> It depends on level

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
````

```ts
/** One panel of a LineGrid: a line through one value for each step of the x axis. */
export interface LinePanel {
  readonly label: string
  /** From the first step to the last. */
  readonly values: readonly number[]
  /** Drawn in the accent: an item that the slide's headline names (../docs/theme.md, "Visual style"). */
  readonly featured: boolean
}

/** The size of a LineGrid panel's plot, in CSS px. */
export interface LineGeometry {
  readonly width: number
  readonly height: number
  /** The space between each side of the plot and the first or the last point. */
  readonly inset: number
}

/** The points of a line: evenly spaced across the plot, with 0 at its bottom edge and `max` at its top edge. */
export function layoutLine(values: readonly number[], max: number, geometry: LineGeometry): Point[] {
  if (values.length < 2) throw new Error(`layoutLine needs two or more values: ${JSON.stringify(values)}`)
  const step = (geometry.width - 2 * geometry.inset) / (values.length - 1)
  return values.map((value, index) => ({
    x: geometry.inset + index * step,
    y: geometry.height * (1 - scaleFraction(value, max)),
  }))
}

/**
 * One panel for each featured talk (featuredTalks): its mean score at each
 * level, from the least to the most advanced. The talks that tie over all
 * respondents (TIED_TALKS) are featured: the panels show how the levels
 * separate them.
 */
export function interestPanels(survey: Survey, top: number, contrasts: number): LinePanel[] {
  return featuredTalks(survey, top, contrasts).map((talk) => ({
    label: talk.shortName,
    values: survey.approaches.map((approach) => meanScore(talk, [approach])),
    featured: talk.tie !== undefined,
  }))
}
```
