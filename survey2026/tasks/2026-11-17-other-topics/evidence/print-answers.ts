// Prints the answers to the other-topics question only, in a random order,
// with no other column: no name, email or row number. It prints answer text
// to the terminal for a person to group; never save its output in the
// project. Usage, from the project root:
//   node tasks/2026-11-17-other-topics/evidence/print-answers.ts survey.csv
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
const rows = csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8'))
const column = rows.columns.find((name) => name.startsWith('Optional - Any other topics'))
if (column === undefined) throw new Error('no column')
console.log(`Column: ${JSON.stringify(column)}`)
const answers = rows.map((row) => (row[column] ?? '').trim()).filter((text) => text !== '')
console.log(`${answers.length} of ${rows.length} respondents answered`)
for (let index = answers.length - 1; index > 0; index--) { const other = Math.floor(Math.random() * (index + 1)); [answers[index], answers[other]] = [answers[other]!, answers[index]!] }
for (const text of answers) console.log(`- ${text.replace(/\s+/g, ' ')}`)
