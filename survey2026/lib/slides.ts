// The chart inputs for each slide, made from the survey.

import {
  formatShare,
  type BarItem,
  type DotRow,
  type DotSeries,
  type LinePanel,
  type PieItem,
  type Tick,
} from './charts.ts'
import { approachName } from './labels.ts'
import type { OtherTopics } from './free-text.ts'
import {
  FORMAT_OPTIONS,
  INTEREST_LEVELS,
  TALKS,
  type FormatOption,
  type TalkTopic,
} from './survey-form.ts'
import {
  levelSkew,
  meanScore,
  rankTalks,
  type Approach,
  type ChoiceCount,
  type RankedTalk,
  type Survey,
  type Talk,
} from './survey.ts'

/** The highest interest score: the end of the scale of a score bar chart. */
export const MAX_INTEREST_SCORE = Math.max(
  ...INTEREST_LEVELS.map((level) => level.score),
)

/**
 * The sum of the counts of `items`, for example the respondents of some
 * approaches.
 */
export function sumCounts(
  items: readonly { readonly count: number }[],
): number {
  return items.reduce((sum, item) => sum + item.count, 0)
}

/** The number of respondents. Each respondent gave one approach. */
export function respondentCount(survey: Survey): number {
  return sumCounts(survey.approaches)
}

/**
 * One bar for each theme of the other topics, with its number of respondents.
 */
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

/**
 * The number of respondents to the format question whose ticked options pass
 * `ticked`.
 */
function formatCount(
  survey: Survey,
  ticked: (options: readonly FormatOption[]) => boolean,
): number {
  return sumCounts(
    survey.formatChoices.filter((choice) => ticked(choice.options)),
  )
}

/**
 * A number of respondents as a share of those who answered the format question,
 * for example "60%".
 */
function formatAnsweredShare(survey: Survey, count: number): string {
  return formatShare(count, formatAnswered(survey))
}

/** The number of respondents who ticked a format option. */
export function formatOptionCount(
  survey: Survey,
  option: FormatOption,
): number {
  return formatCount(survey, (options) => options.includes(option))
}

/**
 * The share of the respondents to the format question who ticked `option`, for
 * example "90%".
 */
export function formatOptionShare(
  survey: Survey,
  option: FormatOption,
): string {
  return formatAnsweredShare(survey, formatOptionCount(survey, option))
}

/**
 * One bar for each format option, with the number of respondents who ticked it.
 */
export function formatItems(survey: Survey): BarItem[] {
  return FORMAT_OPTIONS.map((option) => ({
    label: option.answer,
    value: formatOptionCount(survey, option),
    featured: option.discussion,
  }))
}

/**
 * The number of respondents to the format question who ticked a discussion
 * option.
 */
export function formatDiscussionCount(survey: Survey): number {
  return formatCount(survey, (options) =>
    options.some((option) => option.discussion),
  )
}

/**
 * The share of the respondents to the format question who ticked a discussion
 * option, for example "60%".
 */
export function formatDiscussionShare(survey: Survey): string {
  return formatAnsweredShare(survey, formatDiscussionCount(survey))
}

/** The number of respondents with a "Yes" or "Maybe" answer. */
export function positiveCount(answers: readonly ChoiceCount[]): number {
  return sumCounts(answers.filter((answer) => answer.choice.positive))
}

/**
 * The "Yes" and "Maybe" answers with their counts, for a slide, for example "3
 * yes, 6 maybe".
 */
export function positiveText(answers: readonly ChoiceCount[]): string {
  return answers
    .filter((answer) => answer.choice.positive)
    .map((answer) => `${String(answer.count)} ${answer.choice.shortName}`)
    .join(', ')
}

/**
 * One tick for each interest level that has an answer, by short name, for
 * example "Might" at 1.
 */
export const INTEREST_TICKS: readonly Tick[] = INTEREST_LEVELS.filter(
  (level) => level.answer !== '',
).map((level) => ({
  value: level.score,
  label: level.shortName,
}))

/**
 * The answer that scores the same as no answer, for example "Unlikely to
 * attend".
 */
export const NO_ANSWER_EQUIVALENT: string = (() => {
  const noAnswer = INTEREST_LEVELS.find((level) => level.answer === '')
  const equivalent = INTEREST_LEVELS.find(
    (level) => level.answer !== '' && level.score === noAnswer?.score,
  )
  if (equivalent === undefined)
    throw new Error(
      'INTEREST_LEVELS needs an answer with the score of no answer',
    )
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
  /**
   * The `count` talks with the highest mean score, best first, with the full
   * topic.
   */
  readonly top: BarItem[]
  /**
   * The `count` talks with the lowest mean score, best first, with the full
   * topic.
   */
  readonly bottom: BarItem[]
  /** The number of talks between the top and the bottom. */
  readonly between: number
}

export function talkExtremes(survey: Survey, count: number): TalkExtremes {
  const ranked = rankTalks(survey.talks, survey.approaches)
  if (!Number.isInteger(count) || count < 1 || 2 * count > ranked.length) {
    throw new Error(
      `talkExtremes needs a count from 1 to ${String(Math.floor(ranked.length / 2))}: ${String(count)}`,
    )
  }
  const item = (entry: RankedTalk): BarItem => ({
    label: entry.talk.topic,
    value: entry.score,
  })
  return {
    top: ranked.slice(0, count).map(item),
    bottom: ranked.slice(-count).map(item),
    between: ranked.length - 2 * count,
  }
}

/**
 * The talks that the level chart shows: the `top` talks over all
 * respondents, then the `contrasts` other talks with the largest gap between
 * the first and the last approach.
 */
export function featuredTalks(
  survey: Survey,
  top: number,
  contrasts: number,
): Talk[] {
  const { approaches } = survey
  const first = approaches[0]
  const last = approaches[approaches.length - 1]
  if (first === undefined || last === undefined)
    throw new Error('featuredTalks needs approaches')
  const topTalks = rankTalks(survey.talks, approaches)
    .slice(0, top)
    .map((ranked) => ranked.talk)
  const gap = (talk: Talk): number =>
    Math.abs(meanScore(talk, [first]) - meanScore(talk, [last]))
  const contrastTalks = survey.talks
    .filter((talk) => !topTalks.includes(talk))
    .sort((left, right) => gap(right) - gap(left))
    .slice(0, contrasts)
  return [...topTalks, ...contrastTalks]
}

/**
 * The featured talks (featuredTalks), from the one that skews most to the
 * advanced approaches to the one that skews most to the basic ones (levelSkew).
 */
function talksBySkew(survey: Survey, top: number, contrasts: number): Talk[] {
  return featuredTalks(survey, top, contrasts).sort(
    (one, other) =>
      levelSkew(other, survey.approaches) - levelSkew(one, survey.approaches),
  )
}

/** The input of a DotPlot of interest by approach. */
export interface InterestByLevel {
  readonly series: DotSeries[]
  readonly rows: DotRow[]
  /** The series whose dots a line joins: the first and the last approach. */
  readonly joined: DotSeries[]
}

/**
 * Each approach's mean score for each featured talk, one row for each talk, in
 * the order of talksBySkew.
 */
export function interestByLevel(
  survey: Survey,
  top: number,
  contrasts: number,
): InterestByLevel {
  const groups = survey.approaches.map((approach) => ({
    approach,
    series: {
      label: approachName(approach.answer),
      count: approach.count,
      color: approach.color,
    },
  }))
  const rows = talksBySkew(survey, top, contrasts).map((talk) => ({
    label: talk.shortName,
    points: groups.map(({ approach, series }) => ({
      series,
      value: meanScore(talk, [approach]),
    })),
  }))
  const series = groups.map((group) => group.series)
  return {
    series,
    rows,
    joined: series.filter(
      (_, index) => index === 0 || index === series.length - 1,
    ),
  }
}

/**
 * One panel for each featured talk, in the order of talksBySkew: its mean
 * score at each level, from the least to the most advanced.
 */
export function interestPanels(
  survey: Survey,
  top: number,
  contrasts: number,
): LinePanel[] {
  return talksBySkew(survey, top, contrasts).map((talk) => ({
    label: talk.shortName,
    values: survey.approaches.map((approach) => meanScore(talk, [approach])),
  }))
}

/**
 * The answers that score above 0, from the most interested down. "Unlikely" and
 * no answer both score 0, so they do not separate two talks.
 */
const INTERESTED_LEVELS = INTEREST_LEVELS.filter(
  (level) => level.score > 0,
).sort((left, right) => right.score - left.score)

/** A talk on the list of one approach. */
export interface Favorite {
  /** 1 for the best score. Talks with the same score have the same rank. */
  readonly rank: number
  readonly label: string
  /** Whether the talk is not one of the most wanted over all respondents. */
  readonly distinct: boolean
  /** The click that highlights the talk, or 0 if none does. */
  readonly highlightClick: number
}

/** The most wanted talks of the respondents of one approach. */
export interface FavoriteList {
  readonly name: string
  readonly count: number
  readonly color: string
  readonly favorites: Favorite[]
  /** The most wanted talks over all respondents that are not in `favorites`. */
  readonly others: Favorite[]
}

/**
 * For each approach, its `length` most wanted talks, best first, and then each
 * other talk that has a rank of `length` or better over all respondents, with
 * its rank in the approach. Over all respondents, a tie for the last rank is
 * kept, so there can be more than `length` of these. An approach's own list is
 * cut at `length`, also in a tie.
 *
 * Talks with equal scores have one rank. The one that more people would
 * definitely attend is first, then the one that more would probably attend, and
 * so on. If all of these are equal, they are in the form's order. Only equal
 * scores tie: TIED_TALKS is a tie over all respondents, not in one approach.
 *
 * Each of `highlights` gets a click of its own, in order, the same one on every
 * list.
 */
export function favoritesByLevel(
  survey: Survey,
  length: number,
  highlights: readonly TalkTopic[] = [],
): FavoriteList[] {
  const highlighted = highlights.map(
    (topic) => survey.talks[TALKS.indexOf(topic)],
  )
  const ranking = (approaches: readonly Approach[]) => {
    const scored = survey.talks
      .map((talk) => ({
        talk,
        score: meanScore(talk, approaches),
        // From the most interested answer down.
        answers: INTERESTED_LEVELS.map((level) =>
          approaches.reduce(
            (sum, approach) =>
              sum +
              (talk.levelCounts.get(approach)?.[
                INTEREST_LEVELS.indexOf(level)
              ] ?? 0),
            0,
          ),
        ),
      }))
      .sort(
        (left, right) =>
          right.score - left.score ||
          (right.answers
            .map((count, index) => count - (left.answers[index] ?? 0))
            .find((difference) => difference !== 0) ??
            0),
      )
    return scored.map(({ talk, score }) => ({
      talk,
      rank: 1 + scored.filter((other) => other.score > score).length,
    }))
  }
  const overall = new Set(
    ranking(survey.approaches)
      .filter(({ rank }) => rank <= length)
      .map(({ talk }) => talk),
  )
  return survey.approaches.map((approach) => {
    const ranked = ranking([approach]).map(({ talk, rank }) => ({
      rank,
      label: talk.shortName,
      distinct: !overall.has(talk),
      highlightClick: highlighted.indexOf(talk) + 1,
    }))
    return {
      name: approachName(approach.answer),
      count: approach.count,
      color: approach.color,
      favorites: ranked.slice(0, length),
      others: ranked.slice(length).filter(({ distinct }) => !distinct),
    }
  })
}
