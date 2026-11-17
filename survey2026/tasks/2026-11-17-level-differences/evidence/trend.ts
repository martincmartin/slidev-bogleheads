// Usage, from the project root: node tasks/2026-11-17-level-differences/evidence/trend.ts survey.csv
// does interest in a talk rise or fall with the preferred level? Aggregates only.
import { readFileSync } from 'node:fs'
import { csvParse } from 'd3-dsv'
import { TALKS } from './survey-form.ts'
import { respondents } from './level-differences-with-agreement.ts'
const people = respondents(csvParse(readFileSync(process.argv[2] ?? 'survey.csv', 'utf8')))
let seed = 99; const random = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
// Trend: the covariance of level (0..3) and score over respondents; permutation of levels.
const trend = (levels: number[], scores: number[]) => { const ml = levels.reduce((s, v) => s + v, 0) / levels.length; return levels.reduce((s, l, i) => s + (l - ml) * scores[i]!, 0) }
const levels = people.map((p) => p.group)
const rows = TALKS.map((talk, k) => {
  const scores = people.map((p) => p.scores[k]!)
  const observed = trend(levels, scores)
  const shuffled = [...levels]; let atLeast = 0; const R = 20000
  for (let r = 0; r < R; r++) { for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!] } if (Math.abs(trend(shuffled, scores)) >= Math.abs(observed) - 1e-12) atLeast++ }
  return { name: talk.shortName, direction: observed > 0 ? 'rises' : 'falls', p: (atLeast + 1) / (R + 1) }
}).sort((a, b) => a.p - b.p)
for (const r of rows.slice(0, 8)) console.log(`${r.name.padEnd(22)} ${r.direction} with level, p = ${r.p.toFixed(3)}`)
console.log(`(${rows.length} talks tested; with 25 tests, about 1 would reach p < 0.05 by chance)`)
