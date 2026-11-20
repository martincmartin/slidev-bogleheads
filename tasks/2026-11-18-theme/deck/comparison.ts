// What the comparison deck compares: each accent colour, with each font
// pairing, on each kind of sample slide. scripts/make-slides.ts writes
// slides.md from these lists; layouts/sample.vue draws a slide. The rest of
// the Paper scheme is in styles/index.css; the room numbers of each colour
// come from scripts/colours.ts.

export interface Choice {
  /** The id that slides.md and the CSS classes use. */
  readonly id: string
  /** The name on the slide's tag. */
  readonly name: string
}

/** A colour for accent text on Paper (PLAN.md, 2026-11-20). */
export interface Accent extends Choice {
  readonly colour: string
}

/** An ordered ramp for charts, least to most: --palette-sequential-1 to -4 (PLAN.md, 2026-11-20). */
export interface Ramp extends Choice {
  readonly colours: readonly [string, string, string, string]
}

export const FONTS: readonly Choice[] = [
  { id: 'source', name: 'Source Serif 4 + Inter' },
]

export const KINDS = ['title', 'number', 'dots', 'pie'] as const
export type Kind = (typeof KINDS)[number]
/** The kinds with no accent text: the deck shows each of them once, not once for each accent. */
export const KINDS_WITHOUT_ACCENT: readonly Kind[] = ['dots']
/** The kinds that draw the ramp: the deck shows each of them once for each ramp. */
export const KINDS_WITH_RAMP: readonly Kind[] = ['dots', 'pie']

/** The chosen accent (PLAN.md, 2026-11-20). The trials and their numbers are in PLAN.md. */
export const ACCENTS: readonly Accent[] = [{ id: 'amber', name: 'Amber', colour: '#bd7300' }]

/** The chosen ramp: a pale blue first (chroma 12), then three blues. PLAN.md, 2026-11-20. */
export const RAMPS: readonly Ramp[] = [
  { id: 'pale-blue-first', name: 'Pale blue first', colours: ['#c3d0e5', '#93b6fb', '#067ddf', '#085192'] },
]

/** Finds a choice by its id, for a slide's frontmatter. Throws if there is none. */
export function choice<T extends Choice>(choices: readonly T[], id: string): T {
  const found = choices.find((item) => item.id === id)
  if (found === undefined) {
    throw new Error(`no choice "${id}"; the choices are ${choices.map((item) => item.id).join(', ')}`)
  }
  return found
}

/**
 * The four preferred levels, least to most advanced, with the number of
 * people who chose each, and their mean interest (0 Unlikely to 3
 * Definitely) in each talk of the survey slide "Three of Four Levels Want the
 * Same Talks". Aggregates from the survey deck (lib/slides.ts
 * interestByLevel, top 6, contrasts 1), 2026-11-18, rounded to 3 places.
 */
export const LEVELS: readonly { readonly name: string; readonly count: number }[] = [
  { name: 'Foundational', count: 5 },
  { name: 'Foundations + intermediate', count: 11 },
  { name: 'Mostly intermediate/deeper', count: 26 },
  { name: 'Advanced', count: 11 },
]

/** The index in LEVELS of the most chosen level. */
export function topLevel(): number {
  return LEVELS.reduce((best, level, index) => (level.count > (LEVELS[best]?.count ?? 0) ? index : best), 0)
}

/** The word of the top level's name that the pie's label shows as accent text. */
export const PIE_ACCENT_WORD = 'intermediate'

/** The number of respondents who chose a level. */
export function respondentCount(): number {
  return LEVELS.reduce((sum, level) => sum + level.count, 0)
}

/** The percentage of all respondents who chose a level, rounded. */
export function levelPercent(index: number): number {
  return Math.round(((LEVELS[index]?.count ?? 0) / respondentCount()) * 100)
}

/** Mean interest of each level in each talk, in the order of LEVELS. */
export const TALKS: readonly { readonly name: string; readonly interest: readonly number[] }[] = [
  { name: 'Taxes', interest: [1, 2.455, 2.115, 2] },
  { name: 'Open Discussion', interest: [1.2, 2.364, 1.885, 2.091] },
  { name: 'Roth Conversions', interest: [1, 2, 1.808, 1.909] },
  { name: 'Withdrawal Rates', interest: [2.2, 2.091, 1.808, 1.182] },
  { name: 'AI vs. Indexing', interest: [1.6, 2.182, 1.808, 1.273] },
  { name: 'Medicare', interest: [1.2, 1.455, 1.654, 2] },
  { name: 'Boglehead Basics', interest: [1.8, 1.545, 1, 0.545] },
]

/** The interest scale of the dot plot. */
export const INTEREST_TICKS = ['Unlikely', 'Might', 'Probably', 'Definitely'] as const
