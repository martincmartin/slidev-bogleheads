// Reads survey.csv, checks it against lib/survey-form.ts, and writes the
// counts that the charts use to data/summary.json. See docs/survey-data.md.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { csvParse } from 'd3-dsv'
import type { Summary } from '../lib/summary.ts'
import {
  APPROACH_ANSWERS,
  APPROACH_QUESTION,
  INTEREST_LEVELS,
  OTHER_TOPICS_QUESTION,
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

/** Counts the answers that the charts use. Throws if the CSV does not match the form. */
export function summarize(rows: readonly Row[], columns: readonly string[]): Summary {
  checkInterestColumns(columns)
  if (!columns.includes(OTHER_TOPICS_QUESTION)) {
    throw new Error(`The CSV has no column ${JSON.stringify(OTHER_TOPICS_QUESTION)} (OTHER_TOPICS_QUESTION in lib/survey-form.ts).`)
  }
  const approachIndexes = rows.map((row, rowIndex) => approachIndexOf(row, rowIndex))
  return {
    approaches: APPROACH_ANSWERS.map((answer, approachIndex) => ({
      answer,
      count: approachIndexes.filter((index) => index === approachIndex).length,
    })),
    interestLevels: INTEREST_LEVELS.map((level) => level.answer),
    talks: TALKS.map((talk) => ({
      topic: talk.topic,
      levelCounts: countLevels(rows, approachIndexes, interestColumn(talk.topic)),
    })),
    otherTopicsAnswered: rows.filter((row) => (row[OTHER_TOPICS_QUESTION] ?? '').trim() !== '').length,
  }
}

/** Each interest column must be a talk of the form, and each talk must have its column. */
function checkInterestColumns(columns: readonly string[]): void {
  const declared = new Set(TALKS.map((talk) => talk.topic))
  const found = new Set(columns.map(topicOfColumn).filter((topic) => topic !== undefined))
  const undeclared = [...found].filter((topic) => !declared.has(topic))
  const missing = [...declared].filter((topic) => !found.has(topic))
  if (undeclared.length > 0 || missing.length > 0) {
    throw new Error(
      `The interest columns do not match TALKS in lib/survey-form.ts.` +
        ` Not in TALKS: ${JSON.stringify(undeclared)}. Not in the CSV: ${JSON.stringify(missing)}.`,
    )
  }
}

function approachIndexOf(row: Row, rowIndex: number): number {
  const answer = row[APPROACH_QUESTION] ?? ''
  const index = APPROACH_ANSWERS.indexOf(answer)
  if (index < 0) {
    throw new Error(`Response ${String(rowIndex + 1)}: unknown approach answer ${JSON.stringify(answer)}.`)
  }
  return index
}

function countLevels(rows: readonly Row[], approachIndexes: readonly number[], column: string): number[][] {
  const counts = APPROACH_ANSWERS.map(() => INTEREST_LEVELS.map(() => 0))
  rows.forEach((row, rowIndex) => {
    const answer = row[column] ?? ''
    const levelIndex = INTEREST_LEVELS.findIndex((level) => level.answer === answer)
    const approachCounts = counts[approachIndexes[rowIndex] ?? -1]
    if (levelIndex < 0 || approachCounts === undefined) {
      throw new Error(`Response ${String(rowIndex + 1)}: unknown answer ${JSON.stringify(answer)} in ${column}.`)
    }
    approachCounts[levelIndex] = (approachCounts[levelIndex] ?? 0) + 1
  })
  return counts
}

/** The JSON text, with each array of numbers on one line. */
export function formatSummary(summary: Summary): string {
  const text = JSON.stringify(summary, null, 2)
  return text.replace(/\[([\d\s,]+)\]/g, (_match, numbers: string) => `[${numbers.trim().split(/\s*,\s*/).join(', ')}]`) + '\n'
}

function readIfPresent(path: string): string | undefined {
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined
}

/** The text of the summary of the CSV at `csvPath`. Throws if the CSV does not match the form. */
export function summaryText(csvPath: string): string {
  const rows = csvParse(readFileSync(csvPath, 'utf8'))
  return formatSummary(summarize(rows, rows.columns))
}

/** Writes `text` to `summaryPath` if the file holds other text. Returns true if it wrote. */
export function writeSummary(text: string, summaryPath: string): boolean {
  if (readIfPresent(summaryPath) === text) return false
  mkdirSync(dirname(summaryPath), { recursive: true })
  writeFileSync(summaryPath, text)
  return true
}

function main(): void {
  let options: { readonly check: boolean; readonly ifPresent: boolean }
  try {
    const { values, positionals } = parseArgs({
      options: { check: { type: 'boolean', default: false }, 'if-present': { type: 'boolean', default: false } },
      allowPositionals: true,
    })
    if (positionals.length !== 0) throw new Error(`unexpected arguments: ${positionals.join(' ')}`)
    options = { check: values.check, ifPresent: values['if-present'] }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    console.error(USAGE)
    process.exitCode = 2
    return
  }

  if (!existsSync(CSV_PATH)) {
    if (options.ifPresent) {
      console.error('summarize: no survey.csv, so data/summary.json stays as it is.')
    } else {
      console.error(`summarize: ${CSV_PATH} is not there. See docs/survey-data.md.`)
      process.exitCode = 1
    }
    return
  }

  let text: string
  try {
    text = summaryText(CSV_PATH)
  } catch (error) {
    console.error(`summarize: ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 1
    return
  }

  if (options.check) {
    if (readIfPresent(SUMMARY_PATH) !== text) {
      console.error('summarize: data/summary.json is out of date. Run pnpm summarize.')
      process.exitCode = 1
    }
    return
  }
  if (writeSummary(text, SUMMARY_PATH)) console.error('summarize: wrote data/summary.json')
}

if (import.meta.main) main()
