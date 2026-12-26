// The format of data/summary.json, which scripts/summarize.ts writes and the
// deck reads. It holds counts only: no answer text from a respondent.

export interface ApproachSummary {
  /** The answer text, as in lib/survey-form.ts. */
  readonly answer: string
  /** The number of respondents who gave this answer. */
  readonly count: number
}

export interface TalkSummary {
  /** The topic, as in lib/survey-form.ts. */
  readonly topic: string
  /**
   * levelCounts[approachIndex][levelIndex] is the number of respondents with
   * that approach who gave that interest level. The indexes follow
   * Summary.approaches and Summary.interestLevels.
   */
  readonly levelCounts: readonly (readonly number[])[]
}

export interface Summary {
  /** In the order of APPROACH_ANSWERS. */
  readonly approaches: readonly ApproachSummary[]
  /** The answer texts of INTEREST_LEVELS, in their order. */
  readonly interestLevels: readonly string[]
  /** In the order of TALKS. */
  readonly talks: readonly TalkSummary[]
  /** The number of respondents who answered OTHER_TOPICS_QUESTION. */
  readonly otherTopicsAnswered: number
  /** The number of respondents who answered STRUGGLE_QUESTION. */
  readonly struggleAnswered: number
  /** The number of respondents who answered COMMENTS_QUESTION. */
  readonly commentsAnswered: number
  /**
   * For each set of FORMAT_OPTIONS that respondents ticked, the number who
   * ticked exactly that set. A set is the indexes of its options, in order;
   * an empty set is a write-in only. No answer is not counted.
   */
  readonly formatChoices: readonly FormatChoiceSummary[]
  /** The number of respondents who wrote in a format of their own. */
  readonly formatWriteIns: number
  /**
   * The number of respondents with each answer of PRESENTING_ANSWERS, in its
   * order. No answer is not counted.
   */
  readonly presenting: readonly number[]
  /**
   * The number of respondents with each answer of PLANNING_ANSWERS, in its
   * order. No answer is not counted.
   */
  readonly planning: readonly number[]
}

export interface FormatChoiceSummary {
  readonly options: readonly number[]
  readonly count: number
}
