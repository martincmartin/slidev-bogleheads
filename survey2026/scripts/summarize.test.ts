import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  APPROACH_ANSWERS,
  APPROACH_QUESTION,
  INTEREST_LEVELS,
  OTHER_TOPICS_QUESTION,
  TALKS,
  interestColumn,
} from '../lib/survey-form.ts'
import { formatSummary, summarize, type Row } from './summarize.ts'

const COLUMNS = ['Timestamp', APPROACH_QUESTION, ...TALKS.map((talk) => interestColumn(talk.topic)), OTHER_TOPICS_QUESTION, 'Name']
const FIRST_TALK = TALKS[0]?.topic ?? ''

function row(approachIndex: number, firstTalkAnswer: string): Row {
  return {
    Timestamp: 'now',
    [APPROACH_QUESTION]: APPROACH_ANSWERS[approachIndex],
    [interestColumn(FIRST_TALK)]: firstTalkAnswer,
    Name: 'A Person',
  }
}

test('summarize counts each approach and each interest level by approach', () => {
  const rows = [row(0, 'Definitely attend'), row(0, ''), row(2, 'Might attend')]
  const summary = summarize(rows, COLUMNS)
  assert.deepEqual(
    summary.approaches.map((approach) => approach.count),
    [2, 0, 1, 0],
  )
  assert.deepEqual(summary.talks[0]?.levelCounts, [
    [1, 0, 0, 0, 1],
    [0, 0, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 0, 0],
  ])
  assert.equal(summary.interestLevels.length, INTEREST_LEVELS.length)
})

test('summarize holds no answer text from a respondent', () => {
  const text = formatSummary(summarize([{ ...row(1, 'Probably attend'), [OTHER_TOPICS_QUESTION]: 'Wills' }], COLUMNS))
  assert.equal(text.includes('A Person'), false)
  assert.equal(text.includes('Wills'), false)
})

test('summarize counts the answers to the other-topics question, not blank ones', () => {
  const rows = [row(0, ''), { ...row(0, ''), [OTHER_TOPICS_QUESTION]: 'Wills' }, { ...row(0, ''), [OTHER_TOPICS_QUESTION]: '  ' }]
  assert.equal(summarize(rows, COLUMNS).otherTopicsAnswered, 1)
})

test('summarize rejects a CSV without the other-topics column', () => {
  assert.throws(() => summarize([], COLUMNS.filter((column) => column !== OTHER_TOPICS_QUESTION)), /no column/)
})

test('summarize rejects an unknown approach answer', () => {
  assert.throws(() => summarize([{ ...row(0, ''), [APPROACH_QUESTION]: 'Expert' }], COLUMNS), /Response 1: unknown approach/)
})

test('summarize rejects an unknown interest answer', () => {
  assert.throws(() => summarize([row(0, 'Maybe')], COLUMNS), /Response 1: unknown answer "Maybe"/)
})

test('summarize rejects a talk column that the form does not declare', () => {
  assert.throws(() => summarize([], [...COLUMNS, interestColumn('Crypto')]), /Not in TALKS: \["Crypto"\]/)
})

test('summarize rejects a declared talk that has no column', () => {
  assert.throws(() => summarize([], COLUMNS.filter((column) => column !== interestColumn(FIRST_TALK))), /Not in the CSV: \[".+"\]/)
})

test('formatSummary puts each array of numbers on one line', () => {
  const text = formatSummary(summarize([row(3, 'Unlikely to attend')], COLUMNS))
  assert.match(text, /\[0, 1, 0, 0, 0\]/)
  assert.ok(text.endsWith('}\n'))
})
