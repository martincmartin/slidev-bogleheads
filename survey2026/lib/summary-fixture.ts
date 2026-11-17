// A Summary for tests: the form's answers, with counts that each test gives.

import type { Summary } from './summary.ts'
import { APPROACH_ANSWERS, INTEREST_LEVELS, TALKS } from './survey-form.ts'

/**
 * A summary in which talk `talkIndex` has `levelCounts(talkIndex,
 * approachIndex)` for each approach, and every other count is 0. `fields`
 * replaces whole fields, for example `approaches` or `formatChoices`.
 */
export function makeSummary(
  levelCounts: (talkIndex: number, approachIndex: number) => number[],
  fields: Partial<Summary> = {},
): Summary {
  return {
    approaches: APPROACH_ANSWERS.map((answer) => ({ answer, count: 0 })),
    interestLevels: INTEREST_LEVELS.map((level) => level.answer),
    otherTopicsAnswered: 0,
    struggleAnswered: 0,
    commentsAnswered: 0,
    formatChoices: [],
    formatWriteIns: 0,
    presenting: [0, 0, 0],
    planning: [0, 0, 0, 0],
    talks: TALKS.map((talk, talkIndex) => ({
      topic: talk.topic,
      levelCounts: APPROACH_ANSWERS.map((_answer, approachIndex) => levelCounts(talkIndex, approachIndex)),
    })),
    ...fields,
  }
}
