// How a chart writes its labels: a long label as a heading and an optional
// description, and a number of people.

export interface LabelParts {
  readonly heading: string
  readonly description: string | undefined
}

/**
 * The name of a group of respondents: the heading of its approach answer, for
 * example "Advanced".
 */
export function approachName(answer: string): string {
  return splitLabel(answer).heading
}

/**
 * A number of respondents for a chart, for example "5 people" or "1 person".
 */
export function peopleText(count: number): string {
  return `${String(count)} ${count === 1 ? 'person' : 'people'}`
}

const SEPARATORS = [' — ', ': ']

/**
 * Splits a label at its first " — ", or else at its first ": ". For example,
 * "REITs: Real Estate Investment Trusts" gives the heading "REITs". A label
 * with neither separator is all heading.
 */
export function splitLabel(text: string): LabelParts {
  for (const separator of SEPARATORS) {
    const index = text.indexOf(separator)
    if (index > 0) {
      return {
        heading: text.slice(0, index),
        description: text.slice(index + separator.length),
      }
    }
  }
  return { heading: text, description: undefined }
}
