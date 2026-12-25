// Prints the slides of the handout, as a range for `slidev export --range`:
// each slide except those with `handout: false` in their frontmatter.
// `pnpm pdf` uses it. Usage: node scripts/handout-range.ts

import { fileURLToPath } from 'node:url'
import { parser } from '@slidev/cli'

const PROJECT = fileURLToPath(new URL('../', import.meta.url))
const DECK = fileURLToPath(new URL('../slides.md', import.meta.url))

/** The part of a parsed slide that says whether the handout has it. */
interface HandoutSlide {
  readonly frontmatter: Readonly<Record<string, unknown>>
}

/** The numbers of the slides that the handout has, for example "1,2,4". */
export function handoutRange(slides: readonly HandoutSlide[]): string {
  const numbers = slides.flatMap((slide, index) => (slide.frontmatter['handout'] === false ? [] : [index + 1]))
  // Slidev reads an empty range as "all slides".
  if (numbers.length === 0) throw new Error('No slide is in the handout.')
  return numbers.join(',')
}

if (import.meta.main) {
  // The slides as Slidev numbers them: without the hidden ones.
  const { slides } = await parser.load({ roots: [PROJECT], userRoot: PROJECT }, DECK)
  console.log(handoutRange(slides))
}
