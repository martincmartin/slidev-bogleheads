import assert from 'node:assert/strict'
import { test } from 'node:test'
import { OTHER_TOPICS } from './other-topics.ts'
import { survey } from './survey-data.ts'

test('the other-topics grouping covers the answers in data/summary.json', () => {
  // If this fails, the CSV has new answers: group them again (docs/survey-data.md).
  assert.equal(OTHER_TOPICS.answered, survey.otherTopicsAnswered)
})
