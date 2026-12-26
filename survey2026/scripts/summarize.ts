// Reads survey.csv, checks it against lib/survey-form.ts, and writes the
// counts that the charts use to data/summary.json. See docs/survey-data.md.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { csvParse } from 'd3-dsv'
import type { FormatChoiceSummary, Summary } from '../lib/summary.ts'
import {
  APPROACH_ANSWERS,
  APPROACH_QUESTION,
  COMMENTS_QUESTION,
  FORMAT_OPTIONS,
  FORMAT_QUESTION,
  INTEREST_LEVELS,
  PLANNING_ANSWERS,
  PLANNING_QUESTION,
  PRESENTING_ANSWERS,
  PRESENTING_QUESTION,
  type Choice,
  OTHER_TOPICS_QUESTION,
  STRUGGLE_QUESTION,
  TALKS,
  interestColumn,
  topicOfColumn,
} from '../lib/survey-form.ts'

const USAGE = `usage: node scripts/summarize.ts [--check] [--if-present]
  --check       Do not write. Fail if data/summary.json is out of date.
  --if-present  If survey.csv is not there, keep data/summary.json and exit 0.`

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const CSV_PATH = join(ROOT, 'survey.csv')
export const SUMMARY_PATH = join(ROOT, 'data', 'summary.json')

/** One response: the answer text for each column title. */
export type Row = Readonly<Record<string, string | undefined>>

/**
 * Counts the answers that the charts use. Throws if the CSV does not match the
 * form.
 */
export function summarize(
  rows: readonly Row[],
  columns: readonly string[],
): Summary {
  checkInterestColumns(columns)
  for (const [question, name] of [
    [APPROACH_QUESTION, 'APPROACH_QUESTION'],
    [OTHER_TOPICS_QUESTION, 'OTHER_TOPICS_QUESTION'],
    [STRUGGLE_QUESTION, 'STRUGGLE_QUESTION'],
    [COMMENTS_QUESTION, 'COMMENTS_QUESTION'],
    [FORMAT_QUESTION, 'FORMAT_QUESTION'],
    [PRESENTING_QUESTION, 'PRESENTING_QUESTION'],
    [PLANNING_QUESTION, 'PLANNING_QUESTION'],
  ] as const) {
    if (!columns.includes(question)) {
      throw new Error(
        `The CSV has no column ${JSON.stringify(question)} (${name} in lib/survey-form.ts).`,
      )
    }
  }
  const formats = rows
    .map((row) => parseFormat(row[FORMAT_QUESTION] ?? ''))
    .filter((format) => format !== undefined)
  const approachIndexes = rows.map((row, rowIndex) =>
    approachIndexOf(row, rowIndex),
  )
  return {
    approaches: APPROACH_ANSWERS.map((answer, approachIndex) => ({
      answer,
      count: approachIndexes.filter((index) => index === approachIndex).length,
    })),
    interestLevels: INTEREST_LEVELS.map((level) => level.answer),
    talks: TALKS.map((talk) => ({
      topic: talk.topic,
      levelCounts: countLevels(
        rows,
        approachIndexes,
        interestColumn(talk.topic),
      ),
    })),
    otherTopicsAnswered: answeredCount(rows, OTHER_TOPICS_QUESTION),
    struggleAnswered: answeredCount(rows, STRUGGLE_QUESTION),
    commentsAnswered: answeredCount(rows, COMMENTS_QUESTION),
    formatChoices: countChoices(formats.map((format) => format.options)),
    formatWriteIns: formats.filter((format) => format.writeIn).length,
    presenting: countAnswers(rows, PRESENTING_QUESTION, PRESENTING_ANSWERS),
    planning: countAnswers(rows, PLANNING_QUESTION, PLANNING_ANSWERS),
  }
}

/**
 * The number of rows with each answer to `question`, in the order of `answers`.
 * A blank answer is not counted.
 */
function countAnswers(
  rows: readonly Row[],
  question: string,
  answers: readonly Choice[],
): number[] {
  const counts = answers.map(() => 0)
  rows.forEach((row, rowIndex) => {
    const answer = (row[question] ?? '').trim()
    if (answer === '') return
    const index = answerIndex(
      answers.map((choice) => choice.answer),
      answer,
      rowIndex,
      question,
    )
    counts[index] = (counts[index] ?? 0) + 1
  })
  return counts
}

/** The number of rows with an answer to `question` that is not blank. */
function answeredCount(rows: readonly Row[], question: string): number {
  return rows.filter((row) => (row[question] ?? '').trim() !== '').length
}

/**
 * The options that one answer to FORMAT_QUESTION ticks, by index, and whether
 * it also has text of its own. A write-in can hold commas, so the answer is
 * not split: each option is found by its text. Undefined if not answered.
 */
export function parseFormat(
  answer: string,
): { readonly options: number[]; readonly writeIn: boolean } | undefined {
  if (answer.trim() === '') return undefined
  let rest = answer
  const options: number[] = []
  FORMAT_OPTIONS.forEach((option, index) => {
    if (rest.includes(option.answer)) {
      options.push(index)
      rest = rest.replace(option.answer, '')
    }
  })
  return { options, writeIn: rest.replace(/[\s,]/g, '') !== '' }
}

/**
 * The number of answers with each set of options. The sets are sorted, so that
 * the file does not depend on the order of the rows.
 */
function countChoices(
  sets: readonly (readonly number[])[],
): FormatChoiceSummary[] {
  const counts = new Map<
    string,
    { options: readonly number[]; count: number }
  >()
  for (const options of sets) {
    const key = options.join(',')
    const entry = counts.get(key) ?? { options, count: 0 }
    entry.count += 1
    counts.set(key, entry)
  }
  // By code unit, not localeCompare: the file must be the same on every
  // machine.
  return [...counts.entries()]
    .sort(([left], [right]) => (left < right ? -1 : 1))
    .map(([, entry]) => entry)
}

/**
 * Each interest column must be a talk of the form, and each talk must have its
 * column.
 */
function checkInterestColumns(columns: readonly string[]): void {
  const declared = new Set(TALKS.map((talk) => talk.topic))
  const found = new Set(
    columns.map(topicOfColumn).filter((topic) => topic !== undefined),
  )
  const undeclared = [...found].filter((topic) => !declared.has(topic))
  const missing = [...declared].filter((topic) => !found.has(topic))
  if (undeclared.length > 0 || missing.length > 0) {
    throw new Error(
      `The interest columns do not match TALKS in lib/survey-form.ts.` +
        ` Not in TALKS: ${JSON.stringify(undeclared)}. Not in the CSV: ${JSON.stringify(missing)}.`,
    )
  }
}

/**
 * The error for an answer that the form does not declare. It names the
 * response and the column, not the answer: a misplaced cell can hold a name,
 * an email or free text, and terminal output can reach an agent's log.
 */
function unknownAnswer(rowIndex: number, column: string): Error {
  return new Error(
    `Response ${String(rowIndex + 1)}: an answer that lib/survey-form.ts does not declare, in ${column}.`,
  )
}

/**
 * The index of `answer` in `answers`, the answers that the form declares for
 * `column`. Throws if it is not there.
 */
function answerIndex(
  answers: readonly string[],
  answer: string,
  rowIndex: number,
  column: string,
): number {
  const index = answers.indexOf(answer)
  if (index < 0) throw unknownAnswer(rowIndex, column)
  return index
}

/**
 * The index in APPROACH_ANSWERS of a response's approach. Throws if the form
 * does not declare it.
 */
export function approachIndexOf(row: Row, rowIndex: number): number {
  return answerIndex(
    APPROACH_ANSWERS,
    row[APPROACH_QUESTION] ?? '',
    rowIndex,
    APPROACH_QUESTION,
  )
}

const LEVEL_ANSWERS = INTEREST_LEVELS.map((level) => level.answer)

/**
 * The index in INTEREST_LEVELS of a response's answer in an interest column.
 * Throws if the form does not declare it.
 */
export function levelIndexOf(
  row: Row,
  column: string,
  rowIndex: number,
): number {
  return answerIndex(LEVEL_ANSWERS, row[column] ?? '', rowIndex, column)
}

function countLevels(
  rows: readonly Row[],
  approachIndexes: readonly number[],
  column: string,
): number[][] {
  const counts = APPROACH_ANSWERS.map(() => INTEREST_LEVELS.map(() => 0))
  rows.forEach((row, rowIndex) => {
    const levelIndex = levelIndexOf(row, column, rowIndex)
    const approachCounts = counts[approachIndexes[rowIndex] ?? -1]
    if (approachCounts === undefined)
      throw unknownAnswer(rowIndex, APPROACH_QUESTION)
    approachCounts[levelIndex] = (approachCounts[levelIndex] ?? 0) + 1
  })
  return counts
}

/** The JSON text, with each array of numbers on one line. */
export function formatSummary(summary: Summary): string {
  const text = JSON.stringify(summary, null, 2)
  return (
    text.replace(
      /\[([\d\s,]+)\]/g,
      (_match, numbers: string) =>
        `[${numbers
          .trim()
          .split(/\s*,\s*/)
          .join(', ')}]`,
    ) + '\n'
  )
}

function readIfPresent(path: string): string | undefined {
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined
}

/**
 * The text of the summary of the CSV at `csvPath`. Throws if the CSV does not
 * match the form.
 */
function summaryText(csvPath: string): string {
  const rows = csvParse(readFileSync(csvPath, 'utf8'))
  return formatSummary(summarize(rows, rows.columns))
}

/**
 * Writes `text` to `summaryPath` if the file holds other text. Returns true if
 * it wrote.
 */
function writeSummary(text: string, summaryPath: string): boolean {
  if (readIfPresent(summaryPath) === text) return false
  mkdirSync(dirname(summaryPath), { recursive: true })
  writeFileSync(summaryPath, text)
  return true
}

/**
 * The summary text of the CSV, or undefined after it logs why the CSV does not
 * match the form.
 */
function summaryOrLog(csvPath: string): string | undefined {
  try {
    return summaryText(csvPath)
  } catch (error) {
    // The message names the bad response or column, not its text.
    console.error(
      `summarize: ${error instanceof Error ? error.message : String(error)}`,
    )
    return undefined
  }
}

/**
 * Writes data/summary.json from survey.csv if its text changes, and logs to
 * stderr what it did. Returns false, and keeps the old summary, if the CSV
 * does not match the form.
 */
export function updateSummary(): boolean {
  const text = summaryOrLog(CSV_PATH)
  if (text === undefined) return false
  if (writeSummary(text, SUMMARY_PATH))
    console.error('summarize: wrote data/summary.json')
  return true
}

function main(): void {
  let options: { readonly check: boolean; readonly ifPresent: boolean }
  try {
    const { values, positionals } = parseArgs({
      options: {
        check: { type: 'boolean', default: false },
        'if-present': { type: 'boolean', default: false },
      },
      allowPositionals: true,
    })
    if (positionals.length !== 0)
      throw new Error(`unexpected arguments: ${positionals.join(' ')}`)
    options = { check: values.check, ifPresent: values['if-present'] }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    console.error(USAGE)
    process.exitCode = 2
    return
  }

  if (!existsSync(CSV_PATH)) {
    if (options.ifPresent) {
      console.error(
        'summarize: no survey.csv, so data/summary.json stays as it is.',
      )
    } else {
      console.error(
        `summarize: ${CSV_PATH} is not there. See docs/survey-data.md.`,
      )
      process.exitCode = 1
    }
    return
  }

  if (!options.check) {
    if (!updateSummary()) process.exitCode = 1
    return
  }
  const text = summaryOrLog(CSV_PATH)
  if (text === undefined) {
    process.exitCode = 1
    return
  }
  if (readIfPresent(SUMMARY_PATH) !== text) {
    console.error(
      'summarize: data/summary.json is out of date. Run pnpm summarize.',
    )
    process.exitCode = 1
  }
}

if (import.meta.main) main()
