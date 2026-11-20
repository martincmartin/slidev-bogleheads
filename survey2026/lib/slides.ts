// The chart inputs for each slide, made from the survey.

import { formatShare, type BarItem, type DotRow, type DotSeries, type PieItem, type Tick } from './charts.ts'
import { approachName } from './labels.ts'
import type { OtherTopics } from './free-text.ts'
import { FORMAT_OPTIONS, INTEREST_LEVELS, type FormatOption } from './survey-form.ts'
import { meanScore, rankTalks, type ChoiceCount, type RankedTalk, type Survey, type Talk } from './survey.ts'

/** The highest interest score: the end of the scale of a score bar chart. */
export const MAX_INTEREST_SCORE = Math.max(...INTEREST_LEVELS.map((level) => level.score))

/** The sum of the counts of `items`, for example the respondents of some approaches. */
export function sumCounts(items: readonly { readonly count: number }[]): number {
  return items.reduce((sum, item) => sum + item.count, 0)
}

/** The number of respondents. Each respondent gave one approach. */
export function respondentCount(survey: Survey): number {
  return sumCounts(survey.approaches)
}

/** One bar for each theme of the other topics, with its number of respondents. */
export function otherTopicItems(topics: OtherTopics): BarItem[] {
  return topics.themes.map((theme) => ({
    label: `${theme.name} — ${theme.description}`,
    value: theme.count,
    featured: theme.lifeChange,
  }))
}

/** The number of respondents who answered the format question. */
export function formatAnswered(survey: Survey): number {
  return sumCounts(survey.formatChoices)
}

/** The number of respondents to the format question whose ticked options pass `ticked`. */
function formatCount(survey: Survey, ticked: (options: readonly FormatOption[]) => boolean): number {
  return sumCounts(survey.formatChoices.filter((choice) => ticked(choice.options)))
}

/** A number of respondents as a share of those who answered the format question, for example "60%". */
function formatAnsweredShare(survey: Survey, count: number): string {
  return formatShare(count, formatAnswered(survey))
}

/** The number of respondents who ticked a format option. */
export function formatOptionCount(survey: Survey, option: FormatOption): number {
  return formatCount(survey, (options) => options.includes(option))
}

/** The share of the respondents to the format question who ticked `option`, for example "90%". */
export function formatOptionShare(survey: Survey, option: FormatOption): string {
  return formatAnsweredShare(survey, formatOptionCount(survey, option))
}

/** One bar for each format option, with the number of respondents who ticked it. */
export function formatItems(survey: Survey): BarItem[] {
  return FORMAT_OPTIONS.map((option) => ({
    label: option.answer,
    value: formatOptionCount(survey, option),
    featured: option.discussion,
  }))
}

/** The number of respondents to the format question who ticked a discussion option. */
export function formatDiscussionCount(survey: Survey): number {
  return formatCount(survey, (options) => options.some((option) => option.discussion))
}

/** The share of the respondents to the format question who ticked a discussion option, for example "60%". */
export function formatDiscussionShare(survey: Survey): string {
  return formatAnsweredShare(survey, formatDiscussionCount(survey))
}

/** The number of respondents with a "Yes" or "Maybe" answer. */
export function positiveCount(answers: readonly ChoiceCount[]): number {
  return sumCounts(answers.filter((answer) => answer.choice.positive))
}

/** The "Yes" and "Maybe" answers with their counts, for a slide, for example "3 yes, 6 maybe". */
export function positiveText(answers: readonly ChoiceCount[]): string {
  return answers
    .filter((answer) => answer.choice.positive)
    .map((answer) => `${String(answer.count)} ${answer.choice.shortName}`)
    .join(', ')
}

/** One tick for each interest level that has an answer, by short name, for example "Might" at 1. */
export const INTEREST_TICKS: readonly Tick[] = INTEREST_LEVELS.filter((level) => level.answer !== '').map((level) => ({
  value: level.score,
  label: level.shortName,
}))

/** The answer that scores the same as no answer, for example "Unlikely to attend". */
export const NO_ANSWER_EQUIVALENT: string = (() => {
  const noAnswer = INTEREST_LEVELS.find((level) => level.answer === '')
  const equivalent = INTEREST_LEVELS.find((level) => level.answer !== '' && level.score === noAnswer?.score)
  if (equivalent === undefined) throw new Error('INTEREST_LEVELS needs an answer with the score of no answer')
  return equivalent.answer
})()

/** One item for each approach, with its number of respondents. */
export function approachItems(survey: Survey): PieItem[] {
  return survey.approaches.map((approach) => ({
    label: approach.answer,
    value: approach.count,
    color: approach.color,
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

export function talkExtremes(survey: Survey, count: number, featured: number): TalkExtremes {
  const ranked = rankTalks(survey.talks, survey.approaches)
  if (!Number.isInteger(count) || count < 1 || 2 * count > ranked.length) {
    throw new Error(`talkExtremes needs a count from 1 to ${String(Math.floor(ranked.length / 2))}: ${String(count)}`)
  }
  if (!Number.isInteger(featured) || featured < 0 || featured > count) {
    throw new Error(`talkExtremes needs from 0 to ${String(count)} featured talks: ${String(featured)}`)
  }
  const item = (entry: RankedTalk, index: number): BarItem => ({
    label: entry.talk.topic,
    value: entry.score,
    featured: index < featured,
  })
  return {
    top: ranked.slice(0, count).map(item),
    bottom: ranked.slice(-count).map((entry) => item(entry, count)),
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
  const topTalks = rankTalks(survey.talks, approaches)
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
  const groups = survey.approaches.map((approach) => ({
    approach,
    series: { label: approachName(approach.answer), count: approach.count, color: approach.color },
  }))
  const rows = featuredTalks(survey, top, contrasts).map((talk) => ({
    label: talk.shortName,
    points: groups.map(({ approach, series }) => ({ series, value: meanScore(talk, [approach]) })),
  }))
  return { series: groups.map((group) => group.series), rows }
}
