// The survey results as objects for the slides, made from data/summary.json
// and lib/survey-form.ts, and the scores that rank the talks.

import type { Summary } from './summary.ts'
import {
  APPROACH_ANSWERS,
  FORMAT_OPTIONS,
  INTEREST_LEVELS,
  PLANNING_ANSWERS,
  PRESENTING_ANSWERS,
  TALKS,
  type Choice,
  type FormatOption,
} from './survey-form.ts'

export interface Approach {
  /** The full answer text. */
  readonly answer: string
  /** The number of respondents who gave this answer. */
  readonly count: number
  /** The CSS colour of this approach in every chart. */
  readonly color: string
  /** The CSS colour of text on `color`. */
  readonly textColor: string
}

export interface Talk {
  readonly topic: string
  readonly shortName: string
  /** For each approach, the number of its respondents at each interest level (INTEREST_LEVELS order). */
  readonly levelCounts: ReadonlyMap<Approach, readonly number[]>
}

export interface Survey {
  /** From the least to the most advanced. */
  readonly approaches: readonly Approach[]
  /** In the form's order. */
  readonly talks: readonly Talk[]
  /** The number of respondents who answered OTHER_TOPICS_QUESTION. */
  readonly otherTopicsAnswered: number
  /** The number of respondents who answered STRUGGLE_QUESTION. */
  readonly struggleAnswered: number
  /** The number of respondents who answered COMMENTS_QUESTION. */
  readonly commentsAnswered: number
  /** For each set of format options, the number of respondents who ticked exactly that set. */
  readonly formatChoices: readonly FormatChoice[]
  /** The number of respondents who wrote in a format of their own. */
  readonly formatWriteIns: number
  /** The answers to PRESENTING_QUESTION, with their counts. */
  readonly presenting: readonly ChoiceCount[]
  /** The answers to PLANNING_QUESTION, with their counts. */
  readonly planning: readonly ChoiceCount[]
}

export interface ChoiceCount {
  readonly choice: Choice
  readonly count: number
}

export interface FormatChoice {
  readonly options: readonly FormatOption[]
  readonly count: number
}

/** Makes the objects. Throws if the summary does not match the form: run pnpm summarize. */
export function loadSurvey(summary: Summary): Survey {
  const mismatch = (what: string): Error =>
    new Error(`data/summary.json does not match lib/survey-form.ts (${what}). Run pnpm summarize.`)
  if (
    !sameStrings(
      summary.approaches.map((approach) => approach.answer),
      APPROACH_ANSWERS,
    )
  ) {
    throw mismatch('approaches')
  }
  if (
    !sameStrings(
      summary.interestLevels,
      INTEREST_LEVELS.map((level) => level.answer),
    )
  ) {
    throw mismatch('interest levels')
  }
  if (
    !sameStrings(
      summary.talks.map((talk) => talk.topic),
      TALKS.map((talk) => talk.topic),
    )
  ) {
    throw mismatch('talks')
  }
  const rowsMatch = (rows: readonly (readonly number[])[]): boolean =>
    rows.length === APPROACH_ANSWERS.length && rows.every((row) => row.length === INTEREST_LEVELS.length)
  if (!summary.talks.every((talk) => rowsMatch(talk.levelCounts))) throw mismatch('level counts')
  const approaches = summary.approaches.map((approach, index) => ({
    answer: approach.answer,
    count: approach.count,
    color: `var(--chart-approach-${String(index + 1)})`,
    textColor: `var(--chart-approach-${String(index + 1)}-text)`,
  }))
  const talks = TALKS.map((talkTopic, talkIndex) => {
    const levelCounts = summary.talks[talkIndex]?.levelCounts ?? []
    return {
      topic: talkTopic.topic,
      shortName: talkTopic.shortName,
      levelCounts: new Map(approaches.map((approach, approachIndex) => [approach, levelCounts[approachIndex] ?? []])),
    }
  })
  const formatChoices = summary.formatChoices.map((choice) => ({
    options: choice.options.map((index) => {
      const option = FORMAT_OPTIONS[index]
      if (option === undefined) throw mismatch('format options')
      return option
    }),
    count: choice.count,
  }))
  if (summary.presenting.length !== PRESENTING_ANSWERS.length) throw mismatch('presenting answers')
  if (summary.planning.length !== PLANNING_ANSWERS.length) throw mismatch('planning answers')
  const withCounts = (choices: readonly Choice[], counts: readonly number[]): ChoiceCount[] =>
    choices.map((choice, index) => ({ choice, count: counts[index] ?? 0 }))
  return {
    approaches,
    talks,
    otherTopicsAnswered: summary.otherTopicsAnswered,
    struggleAnswered: summary.struggleAnswered,
    commentsAnswered: summary.commentsAnswered,
    formatChoices,
    formatWriteIns: summary.formatWriteIns,
    presenting: withCounts(PRESENTING_ANSWERS, summary.presenting),
    planning: withCounts(PLANNING_ANSWERS, summary.planning),
  }
}

function sameStrings(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index])
}

/**
 * The mean interest score of a talk over the respondents of some approaches.
 * A respondent who did not answer scores 0, the same as "Unlikely to attend".
 */
export function meanScore(talk: Talk, approaches: readonly Approach[]): number {
  let total = 0
  let respondents = 0
  for (const approach of approaches) {
    const counts = talk.levelCounts.get(approach) ?? []
    INTEREST_LEVELS.forEach((level, levelIndex) => {
      const count = counts[levelIndex] ?? 0
      total += count * level.score
      respondents += count
    })
  }
  return respondents === 0 ? 0 : total / respondents
}

export interface RankedTalk {
  readonly talk: Talk
  readonly score: number
}

/**
 * All the talks, ranked by their mean score over `group`, best first. A tie
 * goes to the higher score over `everyone`, then to the form's order.
 */
export function rankTalks(
  talks: readonly Talk[],
  group: readonly Approach[],
  everyone: readonly Approach[],
): RankedTalk[] {
  return talks
    .map((talk, formIndex) => ({
      talk,
      score: meanScore(talk, group),
      overall: meanScore(talk, everyone),
      formIndex,
    }))
    .sort((left, right) => right.score - left.score || right.overall - left.overall || left.formIndex - right.formIndex)
    .map(({ talk, score }) => ({ talk, score }))
}
