// The chart inputs for each slide, made from the survey.

import type { BarItem, PieItem, RankColumn } from './charts.ts'
import { splitLabel } from './labels.ts'
import { INTEREST_LEVELS } from './survey-form.ts'
import { topTalks, type Survey } from './survey.ts'

/** The highest interest score: the end of the scale of a score bar chart. */
export const MAX_INTEREST_SCORE = Math.max(...INTEREST_LEVELS.map((level) => level.score))

/** The number of respondents. Each respondent gave one approach. */
export function respondentCount(survey: Survey): number {
  return survey.approaches.reduce((sum, approach) => sum + approach.count, 0)
}

/** How the interest score is made, for a slide, for example "Definitely attend 3 · … · Unlikely to attend or no answer 0". */
export function scoringText(): string {
  const byScore = new Map<number, string[]>()
  for (const level of [...INTEREST_LEVELS].reverse()) {
    byScore.set(level.score, [...(byScore.get(level.score) ?? []), level.answer === '' ? 'no answer' : level.answer])
  }
  return [...byScore]
    .sort(([left], [right]) => right - left)
    .map(([score, answers]) => `${answers.join(' or ')} ${String(score)}`)
    .join(' · ')
}

/** One item for each approach, with its number of respondents. */
export function approachItems(survey: Survey): PieItem[] {
  return survey.approaches.map((approach) => ({ label: approach.answer, value: approach.count, color: approach.color }))
}

/** The `count` talks with the highest mean score over all respondents, with the full topic. */
export function topTalkItems(survey: Survey, count: number): BarItem[] {
  return topTalks(survey.talks, survey.approaches, survey.approaches, count).map((ranked) => ({
    label: ranked.talk.topic,
    value: ranked.score,
  }))
}

/** For each approach, the `count` talks with the highest mean score over its respondents, by short name. */
export function topTalkColumns(survey: Survey, count: number): RankColumn[] {
  return survey.approaches.map((approach) => ({
    heading: splitLabel(approach.answer).heading,
    count: approach.count,
    color: approach.color,
    entries: topTalks(survey.talks, [approach], survey.approaches, count).map((ranked) => ({
      item: ranked.talk,
      label: ranked.talk.shortName,
      value: ranked.score,
    })),
  }))
}
