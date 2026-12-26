import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  COMMENTS,
  FORMAT_WRITE_INS,
  OTHER_TOPICS,
  STRUGGLES,
} from './free-text.ts'
import { positiveCount } from './slides.ts'
import { survey } from './survey-data.ts'

// If one of these fails, the CSV has new answers: summarise them again
// (docs/survey-data.md).

test('the other-topics grouping covers the answers in data/summary.json', () => {
  assert.equal(OTHER_TOPICS.answered, survey.otherTopicsAnswered)
})

test('the format write-in summary covers the write-ins in data/summary.json', () => {
  assert.equal(FORMAT_WRITE_INS.answered, survey.formatWriteIns)
})

test('the judgement of the struggle answers covers the answers and the volunteers in data/summary.json', () => {
  assert.equal(STRUGGLES.answered, survey.struggleAnswered)
  assert.equal(STRUGGLES.volunteers, positiveCount(survey.presenting))
})

test('the comments that a slide quotes cover the answers in data/summary.json', () => {
  assert.equal(COMMENTS.answered, survey.commentsAnswered)
})
