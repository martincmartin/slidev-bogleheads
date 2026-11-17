// How a chart shows a long label: a heading, and an optional description.

export interface LabelParts {
  readonly heading: string
  readonly description: string | undefined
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
      return { heading: text.slice(0, index), description: text.slice(index + separator.length) }
    }
  }
  return { heading: text, description: undefined }
}
