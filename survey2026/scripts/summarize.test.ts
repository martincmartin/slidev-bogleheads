import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  APPROACH_ANSWERS,
  APPROACH_QUESTION,
  COMMENTS_QUESTION,
  FORMAT_OPTIONS,
  FORMAT_QUESTION,
  INTEREST_LEVELS,
  OTHER_TOPICS_QUESTION,
  PLANNING_QUESTION,
  PRESENTING_QUESTION,
  STRUGGLE_QUESTION,
  TALKS,
  interestColumn,
} from '../lib/survey-form.ts'
import { formatSummary, parseFormat, summarize, type Row } from './summarize.ts'

const COLUMNS = [
  'Timestamp',
  APPROACH_QUESTION,
  ...TALKS.map((talk) => interestColumn(talk.topic)),
  OTHER_TOPICS_QUESTION,
  STRUGGLE_QUESTION,
  FORMAT_QUESTION,
  PRESENTING_QUESTION,
  PLANNING_QUESTION,
  COMMENTS_QUESTION,
  'Name',
]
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
  const text = formatSummary(
    summarize(
      [{ ...row(1, 'Probably attend'), [OTHER_TOPICS_QUESTION]: 'Wills' }],
      COLUMNS,
    ),
  )
  assert.equal(text.includes('A Person'), false)
  assert.equal(text.includes('Wills'), false)
})

test('summarize counts the answers to the other-topics question, not blank ones', () => {
  const rows = [
    row(0, ''),
    { ...row(0, ''), [OTHER_TOPICS_QUESTION]: 'Wills' },
    { ...row(0, ''), [OTHER_TOPICS_QUESTION]: '  ' },
  ]
  assert.equal(summarize(rows, COLUMNS).otherTopicsAnswered, 1)
})

test('summarize rejects a CSV without the other-topics column', () => {
  assert.throws(
    () =>
      summarize(
        [],
        COLUMNS.filter((column) => column !== OTHER_TOPICS_QUESTION),
      ),
    /no column/,
  )
})

/**
 * Checks that `run` throws an error that names response 1 and `column`, but not
 * `answer`: a cell can hold personal data.
 */
function rejectsAnswer(
  run: () => unknown,
  column: string,
  answer: string,
): void {
  assert.throws(
    run,
    (error: unknown) =>
      error instanceof Error &&
      error.message.startsWith('Response 1:') &&
      error.message.includes(column) &&
      !error.message.includes(answer),
  )
}

test('summarize rejects an unknown approach answer, and does not print it', () => {
  rejectsAnswer(
    () =>
      summarize([{ ...row(0, ''), [APPROACH_QUESTION]: 'Expert' }], COLUMNS),
    APPROACH_QUESTION,
    'Expert',
  )
})

test('summarize rejects an unknown interest answer, and does not print it', () => {
  rejectsAnswer(
    () => summarize([row(0, 'Maybe')], COLUMNS),
    interestColumn(FIRST_TALK),
    'Maybe',
  )
})

test('summarize rejects a talk column that the form does not declare', () => {
  assert.throws(
    () => summarize([], [...COLUMNS, interestColumn('Crypto')]),
    /Not in TALKS: \["Crypto"\]/,
  )
})

test('summarize rejects a declared talk that has no column', () => {
  assert.throws(
    () =>
      summarize(
        [],
        COLUMNS.filter((column) => column !== interestColumn(FIRST_TALK)),
      ),
    /Not in the CSV: \[".+"\]/,
  )
})

test('formatSummary puts each array of numbers on one line', () => {
  const text = formatSummary(summarize([row(3, 'Unlikely to attend')], COLUMNS))
  assert.match(text, /\[0, 1, 0, 0, 0\]/)
  assert.ok(text.endsWith('}\n'))
})

test('parseFormat finds each ticked option by its text, and a write-in with commas', () => {
  const [first, second] = [
    FORMAT_OPTIONS[0]?.answer ?? '',
    FORMAT_OPTIONS[2]?.answer ?? '',
  ]
  assert.deepEqual(parseFormat(`${first}, ${second}`), {
    options: [0, 2],
    writeIn: false,
  })
  assert.deepEqual(parseFormat(`${second}, 45 minutes, then Q&A`), {
    options: [2],
    writeIn: true,
  })
  assert.deepEqual(parseFormat('Watch a video'), { options: [], writeIn: true })
  assert.equal(parseFormat(' '), undefined)
})

test('summarize counts each set of format options, and the write-ins', () => {
  const first = FORMAT_OPTIONS[0]?.answer ?? ''
  const withFormat = (format: string): Row => ({
    ...row(0, ''),
    [FORMAT_QUESTION]: format,
  })
  const summary = summarize(
    [
      withFormat(first),
      withFormat(`${first}, Shorter talks`),
      withFormat(''),
      withFormat('Video'),
    ],
    COLUMNS,
  )
  assert.deepEqual(summary.formatChoices, [
    { options: [], count: 1 },
    { options: [0], count: 2 },
  ])
  assert.equal(summary.formatWriteIns, 2)
})

test('summarize counts each answer to the presenting question, and rejects an unknown one', () => {
  const answer = (text: string): Row => ({
    ...row(0, ''),
    [PRESENTING_QUESTION]: text,
  })
  assert.deepEqual(
    summarize([answer('Yes'), answer('No'), answer('No'), answer('')], COLUMNS)
      .presenting,
    [1, 0, 2],
  )
  rejectsAnswer(
    () => summarize([answer('Perhaps')], COLUMNS),
    PRESENTING_QUESTION,
    'Perhaps',
  )
})
