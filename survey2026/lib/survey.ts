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
  TIED_TALKS,
  type Choice,
  type FormatOption,
  type TalkTopic,
} from './survey-form.ts'

export interface Approach {
  /** The full answer text. */
  readonly answer: string
  /** The number of respondents who gave this answer. */
  readonly count: number
  /**
   * The CSS colour of this approach in every chart: a level of the theme's
   * ordered scale.
   */
  readonly color: string
}

export interface Talk {
  readonly topic: string
  readonly shortName: string
  /**
   * For each approach, the number of its respondents at each interest level
   * (INTEREST_LEVELS order).
   */
  readonly levelCounts: ReadonlyMap<Approach, readonly number[]>
  /** The set of TIED_TALKS that this talk is in, if any. */
  readonly tie: readonly TalkTopic[] | undefined
}

/**
 * The survey, as objects. The counts of the free-text answers and the format
 * write-ins are as in the summary.
 */
export interface Survey extends Pick<
  Summary,
  | 'otherTopicsAnswered'
  | 'struggleAnswered'
  | 'commentsAnswered'
  | 'formatWriteIns'
> {
  /** From the least to the most advanced. */
  readonly approaches: readonly Approach[]
  /** In the form's order. */
  readonly talks: readonly Talk[]
  /**
   * For each set of format options, the number of respondents who ticked
   * exactly that set.
   */
  readonly formatChoices: readonly FormatChoice[]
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

/**
 * Makes the objects. Throws if the summary does not match the form: run pnpm
 * summarize.
 */
export function loadSurvey(summary: Summary): Survey {
  const mismatch = (what: string): Error =>
    new Error(
      `data/summary.json does not match lib/survey-form.ts (${what}). Run pnpm summarize.`,
    )
  const expectSame = (
    what: string,
    found: readonly string[],
    declared: readonly string[],
  ): void => {
    if (!sameStrings(found, declared)) throw mismatch(what)
  }
  expectSame(
    'approaches',
    summary.approaches.map((approach) => approach.answer),
    APPROACH_ANSWERS,
  )
  expectSame(
    'interest levels',
    summary.interestLevels,
    INTEREST_LEVELS.map((level) => level.answer),
  )
  expectSame(
    'talks',
    summary.talks.map((talk) => talk.topic),
    TALKS.map((talk) => talk.topic),
  )
  const rowsMatch = (rows: readonly (readonly number[])[]): boolean =>
    rows.length === APPROACH_ANSWERS.length &&
    rows.every((row) => row.length === INTEREST_LEVELS.length)
  if (!summary.talks.every((talk) => rowsMatch(talk.levelCounts)))
    throw mismatch('level counts')
  const approaches = summary.approaches.map((approach, index) => ({
    answer: approach.answer,
    count: approach.count,
    color: `var(--palette-sequential-${String(index + 1)})`,
  }))
  const talks = TALKS.map((talkTopic, talkIndex) => {
    const levelCounts = summary.talks[talkIndex]?.levelCounts ?? []
    return {
      topic: talkTopic.topic,
      shortName: talkTopic.shortName,
      levelCounts: new Map(
        approaches.map((approach, approachIndex) => [
          approach,
          levelCounts[approachIndex] ?? [],
        ]),
      ),
      tie: TIED_TALKS.find((tie) => tie.includes(talkTopic)),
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
  if (summary.presenting.length !== PRESENTING_ANSWERS.length)
    throw mismatch('presenting answers')
  if (summary.planning.length !== PLANNING_ANSWERS.length)
    throw mismatch('planning answers')
  const withCounts = (
    choices: readonly Choice[],
    counts: readonly number[],
  ): ChoiceCount[] =>
    choices.map((choice, index) => ({ choice, count: counts[index] ?? 0 }))
  const {
    otherTopicsAnswered,
    struggleAnswered,
    commentsAnswered,
    formatWriteIns,
  } = summary
  return {
    approaches,
    talks,
    otherTopicsAnswered,
    struggleAnswered,
    commentsAnswered,
    formatChoices,
    formatWriteIns,
    presenting: withCounts(PRESENTING_ANSWERS, summary.presenting),
    planning: withCounts(PLANNING_ANSWERS, summary.planning),
  }
}

function sameStrings(
  left: readonly string[],
  right: readonly string[],
): boolean {
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  )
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
 * The talks, ranked by their mean score over `approaches`, best first. A tie
 * keeps the order of `talks` (the form's order): the sort is stable. So does
 * a set of TIED_TALKS whose talks are next to each other in the ranking. If
 * another talk is between them, they are not a tie, and the scores decide.
 */
export function rankTalks(
  talks: readonly Talk[],
  approaches: readonly Approach[],
): RankedTalk[] {
  const ranked = talks
    .map((talk) => ({ talk, score: meanScore(talk, approaches) }))
    .sort((left, right) => right.score - left.score)
  for (const tie of new Set(
    talks.flatMap((talk) => (talk.tie === undefined ? [] : [talk.tie])),
  )) {
    const start = ranked.findIndex((entry) => entry.talk.tie === tie)
    const tied = ranked.slice(start, start + tie.length)
    if (!tied.every((entry) => entry.talk.tie === tie)) continue
    tied.sort(
      (left, right) => talks.indexOf(left.talk) - talks.indexOf(right.talk),
    )
    ranked.splice(start, tie.length, ...tied)
  }
  return ranked
}

/**
 * How much a talk's score changes from the first approach to the last, on the
 * least-squares line through all respondents, with one equal step from each
 * approach to the next. Above 0, the talk skews to the advanced approaches;
 * below 0, to the basic ones.
 */
export function levelSkew(talk: Talk, approaches: readonly Approach[]): number {
  const respondents = approaches.reduce(
    (sum, approach) => sum + approach.count,
    0,
  )
  const middle =
    approaches.reduce((sum, approach, step) => sum + step * approach.count, 0) /
    respondents
  let product = 0
  let squares = 0
  approaches.forEach((approach, step) => {
    product += approach.count * (step - middle) * meanScore(talk, [approach])
    squares += approach.count * (step - middle) ** 2
  })
  return ((approaches.length - 1) * product) / squares
}
