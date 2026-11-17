// The chart inputs for each slide, made from the survey.

import type { BarItem, PieItem, RankColumn, Tick } from './charts.ts'
import { splitLabel } from './labels.ts'
import { INTEREST_LEVELS } from './survey-form.ts'
import { rankTalks, type RankedTalk, type Survey } from './survey.ts'

/** The highest interest score: the end of the scale of a score bar chart. */
export const MAX_INTEREST_SCORE = Math.max(...INTEREST_LEVELS.map((level) => level.score))

/** The number of respondents. Each respondent gave one approach. */
export function respondentCount(survey: Survey): number {
  return survey.approaches.reduce((sum, approach) => sum + approach.count, 0)
}

/** One tick for each interest level that has an answer, by short name, for example "Might" at 1. */
export function interestTicks(): Tick[] {
  return INTEREST_LEVELS.filter((level) => level.answer !== '').map((level) => ({ value: level.score, label: level.shortName }))
}

/** The answer that scores the same as no answer, for example "Unlikely to attend". */
export function noAnswerEquivalent(): string {
  const noAnswer = INTEREST_LEVELS.find((level) => level.answer === '')
  const equivalent = INTEREST_LEVELS.find((level) => level.answer !== '' && level.score === noAnswer?.score)
  if (equivalent === undefined) throw new Error('INTEREST_LEVELS needs an answer with the score of no answer')
  return equivalent.answer
}

/** One item for each approach, with its number of respondents. */
export function approachItems(survey: Survey): PieItem[] {
  return survey.approaches.map((approach) => ({
    label: approach.answer,
    value: approach.count,
    color: approach.color,
    textColor: approach.textColor,
  }))
}

/** The ends of the ranking of the talks over all respondents. */
export interface TalkExtremes {
  /** The `count` talks with the highest mean score, best first, with the full topic. */
  readonly top: BarItem[]
  /** The `count` talks with the lowest mean score, best first, with the full topic. */
  readonly bottom: BarItem[]
  /** The number of talks between the top and the bottom. */
  readonly between: number
}

export function talkExtremes(survey: Survey, count: number): TalkExtremes {
  const ranked = rankTalks(survey.talks, survey.approaches, survey.approaches)
  if (!Number.isInteger(count) || count < 1 || 2 * count > ranked.length) {
    throw new Error(`talkExtremes needs a count from 1 to ${String(Math.floor(ranked.length / 2))}: ${String(count)}`)
  }
  const item = (entry: RankedTalk): BarItem => ({ label: entry.talk.topic, value: entry.score })
  return {
    top: ranked.slice(0, count).map(item),
    bottom: ranked.slice(-count).map(item),
    between: ranked.length - 2 * count,
  }
}

/** For each approach, the `count` talks with the highest mean score over its respondents, by short name. */
export function topTalkColumns(survey: Survey, count: number): RankColumn[] {
  return survey.approaches.map((approach) => ({
    heading: splitLabel(approach.answer).heading,
    count: approach.count,
    color: approach.color,
    entries: rankTalks(survey.talks, [approach], survey.approaches).slice(0, count).map((ranked) => ({
      item: ranked.talk,
      label: ranked.talk.shortName,
    })),
  }))
}
