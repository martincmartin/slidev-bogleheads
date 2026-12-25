// Aggregates of the free-text answers against the closed questions. Prints
// counts only. Usage, from the project root:
//   node tasks/2026-12-25-late-responses/evidence/overlaps.ts survey.csv
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import {
  FORMAT_OPTIONS, FORMAT_QUESTION, OTHER_TOPICS_QUESTION, PLANNING_ANSWERS, PLANNING_QUESTION, PRESENTING_ANSWERS,
  PRESENTING_QUESTION, STRUGGLE_QUESTION, type Choice,
} from './lib/survey-form.ts'
import { parseFormat } from './scripts/summarize.ts'

// The struggle answers that offer no question (a remark, and two
// non-answers), as the start of the SHA-256 of their text: no answer text here.
const NOT_A_QUESTION = new Set(process.argv.slice(3))
const rows = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8'))
const digest = (text: string): string => createHash('sha256').update(text).digest('hex').slice(0, 12)
const positive = (answer: string, choices: readonly Choice[]): boolean =>
  choices.some((choice) => choice.answer === answer.trim() && choice.positive)
const people = rows.map((row) => {
  const struggle = (row[STRUGGLE_QUESTION] ?? '').trim()
  const options = parseFormat(row[FORMAT_QUESTION] ?? '')?.options ?? []
  return {
    struggle, question: struggle !== '' && !NOT_A_QUESTION.has(digest(struggle)),
    presents: positive(row[PRESENTING_QUESTION] ?? '', PRESENTING_ANSWERS),
    plans: positive(row[PLANNING_QUESTION] ?? '', PLANNING_ANSWERS),
    groupDiscussion: options.includes(2), anyDiscussion: options.some((index) => FORMAT_OPTIONS[index]?.discussion),
    formatAnswered: (row[FORMAT_QUESTION] ?? '').trim() !== '', talk: options.includes(0), panel: options.includes(1), roundtable: options.includes(3),
    otherTopic: (row[OTHER_TOPICS_QUESTION] ?? '').trim() !== '',
  }
})
type Person = (typeof people)[number]
const count = (test: (person: Person) => boolean): number => people.filter(test).length
const show = (label: string, value: number): void => { console.log(`${label}: ${value}`) }
for (const [name, members] of [['all', people], ['early 58', people.slice(0, 58)], ['late 27', people.slice(58)]] as const) {
  const of = (test: (person: Person) => boolean): string => `${members.filter(test).length}`
  const answered = members.filter((p) => p.formatAnswered).length
  console.log(`format, ${name} (${answered} answered): talk ${of((p) => p.talk)}, panel ${of((p) => p.panel)}, group discussion ${of((p) => p.groupDiscussion)}, roundtable ${of((p) => p.roundtable)}, a discussion format ${of((p) => p.anyDiscussion)}, talk and discussion ${of((p) => p.talk && p.anyDiscussion)}`)
}
show('struggle answers', count((p) => p.struggle !== ''))
show('struggle answers excluded', count((p) => p.struggle !== '' && !p.question))
show('real questions', count((p) => p.question))
show('would present or lead (yes or maybe)', count((p) => p.presents))
show('both', count((p) => p.question && p.presents))
show('offering (either)', count((p) => p.question || p.presents))
show('real questions from people who chose the group discussion', count((p) => p.question && p.groupDiscussion))
show('real questions from people who chose a discussion format', count((p) => p.question && p.anyDiscussion))
show('would help plan (yes or maybe)', count((p) => p.plans))
show('would present, plan, or both', count((p) => p.presents || p.plans))
show('would present and plan', count((p) => p.presents && p.plans))
show('answered both the other-topics and the struggle question', count((p) => p.otherTopic && p.struggle !== ''))
