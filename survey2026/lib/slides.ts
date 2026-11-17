// The chart inputs for each slide, made from the survey.

import {
  formatShare,
  type BarItem,
  type DotRow,
  type DotSeries,
  type PieItem,
  type StripHighlight,
  type StripRow,
  type Tick,
} from './charts.ts'
import { splitLabel } from './labels.ts'
import type { OtherTopics } from './free-text.ts'
import { FORMAT_OPTIONS, INTEREST_LEVELS, type FormatOption } from './survey-form.ts'
import { meanScore, rankTalks, type ChoiceCount, type RankedTalk, type Survey, type Talk } from './survey.ts'

/** The highest interest score: the end of the scale of a score bar chart. */
export const MAX_INTEREST_SCORE = Math.max(...INTEREST_LEVELS.map((level) => level.score))

/** The number of respondents. Each respondent gave one approach. */
export function respondentCount(survey: Survey): number {
  return survey.approaches.reduce((sum, approach) => sum + approach.count, 0)
}

/** One bar for each theme of the other topics, with its number of respondents. */
export function otherTopicItems(topics: OtherTopics): BarItem[] {
  return topics.themes.map((theme) => ({ label: `${theme.name} — ${theme.description}`, value: theme.count }))
}

/** The number of respondents who answered the format question. */
export function formatAnswered(survey: Survey): number {
  return survey.formatChoices.reduce((sum, choice) => sum + choice.count, 0)
}

/** The number of respondents who ticked a format option. */
export function formatOptionCount(survey: Survey, option: FormatOption): number {
  return survey.formatChoices
    .filter((choice) => choice.options.includes(option))
    .reduce((sum, choice) => sum + choice.count, 0)
}

/** One bar for each format option, with the number of respondents who ticked it. */
export function formatItems(survey: Survey): BarItem[] {
  return FORMAT_OPTIONS.map((option) => ({ label: option.answer, value: formatOptionCount(survey, option) }))
}

/** The number of respondents to the format question who ticked a discussion option. */
export function formatDiscussionCount(survey: Survey): number {
  return survey.formatChoices
    .filter((choice) => choice.options.some((option) => option.discussion))
    .reduce((sum, choice) => sum + choice.count, 0)
}

/** The share of the respondents to the format question who ticked a discussion option, for example "60%". */
export function formatDiscussionShare(survey: Survey): string {
  return formatShare(formatDiscussionCount(survey), formatAnswered(survey))
}

/** The number of respondents with a "Yes" or "Maybe" answer. */
export function positiveCount(answers: readonly ChoiceCount[]): number {
  return answers.filter((answer) => answer.choice.positive).reduce((sum, answer) => sum + answer.count, 0)
}

/** The "Yes" and "Maybe" answers with their counts, for a slide, for example "3 yes, 6 maybe". */
export function positiveText(answers: readonly ChoiceCount[]): string {
  return answers
    .filter((answer) => answer.choice.positive)
    .map((answer) => `${String(answer.count)} ${answer.choice.shortName}`)
    .join(', ')
}

/** One tick for each interest level that has an answer, by short name, for example "Might" at 1. */
export function interestTicks(): Tick[] {
  return INTEREST_LEVELS.filter((level) => level.answer !== '').map((level) => ({
    value: level.score,
    label: level.shortName,
  }))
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

/**
 * The talks that the level charts show: the `top` talks over all
 * respondents, then the `contrasts` other talks with the largest gap between
 * the first and the last approach.
 */
export function featuredTalks(survey: Survey, top: number, contrasts: number): Talk[] {
  const { approaches } = survey
  const first = approaches[0]
  const last = approaches[approaches.length - 1]
  if (first === undefined || last === undefined) throw new Error('featuredTalks needs approaches')
  const topTalks = rankTalks(survey.talks, approaches, approaches)
    .slice(0, top)
    .map((ranked) => ranked.talk)
  const gap = (talk: Talk): number => Math.abs(meanScore(talk, [first]) - meanScore(talk, [last]))
  const contrastTalks = survey.talks
    .filter((talk) => !topTalks.includes(talk))
    .sort((left, right) => gap(right) - gap(left))
    .slice(0, contrasts)
  return [...topTalks, ...contrastTalks]
}

/** The short names of the contrast talks of featuredTalks, for a slide, for example "Boglehead Basics". */
export function contrastNames(survey: Survey, top: number, contrasts: number): string {
  return featuredTalks(survey, top, contrasts)
    .slice(top)
    .map((talk) => talk.shortName)
    .join(', ')
}

/** The input of a DotPlot of interest by approach. */
export interface InterestByLevel {
  readonly series: DotSeries[]
  readonly rows: DotRow[]
}

/** Each approach's mean score for each featured talk (featuredTalks), one row for each talk. */
export function interestByLevel(survey: Survey, top: number, contrasts: number): InterestByLevel {
  const series = new Map(
    survey.approaches.map((approach) => [
      approach,
      { label: splitLabel(approach.answer).heading, count: approach.count, color: approach.color },
    ]),
  )
  const rows = featuredTalks(survey, top, contrasts).map((talk) => ({
    label: talk.shortName,
    points: survey.approaches.flatMap((approach) => {
      const dotSeries = series.get(approach)
      return dotSeries === undefined ? [] : [{ series: dotSeries, value: meanScore(talk, [approach]) }]
    }),
  }))
  return { series: [...series.values()], rows }
}

/** The input of a StripPlot of interest in every talk, one row for each approach. */
export interface LevelStrips {
  readonly highlights: StripHighlight[]
  readonly rows: StripRow[]
}

/**
 * For each approach, the mean score of every talk. The featured talks
 * (featuredTalks) are highlights, coloured --chart-highlight-1, -2, … in order.
 */
export function levelStrips(survey: Survey, top: number, contrasts: number): LevelStrips {
  const highlights = new Map(
    featuredTalks(survey, top, contrasts).map((talk, index) => [
      talk,
      { label: talk.shortName, color: `var(--chart-highlight-${String(index + 1)})` },
    ]),
  )
  const rows = survey.approaches.map((approach) => ({
    label: splitLabel(approach.answer).heading,
    count: approach.count,
    color: approach.color,
    points: survey.talks.map((talk) => {
      const highlight = highlights.get(talk)
      const value = meanScore(talk, [approach])
      return highlight === undefined ? { value } : { value, highlight }
    }),
  }))
  return { highlights: [...highlights.values()], rows }
}
