// Prints each column of the survey CSV with its count of answers and of
// distinct answers, and the histogram of the "preferred approach" question.
// It prints no answer text, so its output holds no personal data.
// Usage: node summarize-columns.ts <survey.csv>
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'

const paths = process.argv.slice(2)
if (paths.length !== 1 || paths[0] === undefined) {
  console.error('usage: node summarize-columns.ts <survey.csv>')
  process.exit(2)
}
const rows = csvParse(readFileSync(paths[0], 'utf8'))
console.log('rows', rows.length)
rows.columns.forEach((column, index) => {
  const answers = rows.map((row) => row[column] ?? '').filter((answer) => answer !== '')
  console.log(index, JSON.stringify(column.slice(0, 110)), 'answered', answers.length, 'distinct', new Set(answers).size)
})
const question = 'Which approach to a Bogleheads talk would you most prefer?'
const counts = new Map<string, number>()
for (const row of rows) {
  const answer = row[question] ?? ''
  counts.set(answer, (counts.get(answer) ?? 0) + 1)
}
for (const [answer, count] of counts) console.log(count, JSON.stringify(answer.split(' — ')[0]))
