// The answers to OTHER_TOPICS_QUESTION (lib/survey-form.ts), grouped by theme
// by hand. It holds counts and the names of themes in our own words: no
// answer text. When the number of answers in data/summary.json changes, a
// test fails: group the answers again. See docs/survey-data.md.

/** A theme that two or more respondents named. */
export interface TopicTheme {
  readonly name: string
  readonly description: string
  /** The number of respondents whose answer is in this theme. One answer can be in two themes. */
  readonly count: number
}

export interface OtherTopics {
  /** The number of answers that were grouped. It must equal Survey.otherTopicsAnswered. */
  readonly answered: number
  /** Most named first. */
  readonly themes: readonly TopicTheme[]
  /** The number of topics that only one respondent named. */
  readonly singleTopics: number
}

// Grouped from the CSV with SHA-256 52a3dad4…, in task tasks/2026-11-17-other-topics/.
export const OTHER_TOPICS: OtherTopics = {
  answered: 16,
  themes: [
    { name: 'Estate planning', description: 'Wills, trusts, passing on wealth', count: 5 },
    { name: 'Planning software', description: 'For example MaxiFi and Boldin', count: 2 },
    { name: 'State taxes', description: 'Moving to a state with lower taxes', count: 2 },
    { name: 'Health and ageing', description: 'Cognitive decline, health and wealth', count: 2 },
    { name: 'Real estate', description: 'Rental properties, selling a house', count: 2 },
  ],
  singleTopics: 3,
}
