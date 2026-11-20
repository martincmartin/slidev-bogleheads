// Free-text answers, summarised by hand in our own words: no answer text.
// Each summary records how many answers it covers. When that number in
// data/summary.json changes, a test fails: summarise the answers again. See
// docs/survey-data.md.

/** A theme of OTHER_TOPICS_QUESTION, and the number of respondents who named it. */
export interface TopicTheme {
  readonly name: string
  readonly description: string
  /** The number of respondents whose answer is in this theme. One answer can be in two themes. */
  readonly count: number
  /** The theme starts from a change in life: retiring, moving, ageing, selling a business. Judged by hand. */
  readonly lifeChange: boolean
}

export interface OtherTopics {
  /** The number of answers that were grouped. It must equal Survey.otherTopicsAnswered. */
  readonly answered: number
  /** Most named first. */
  readonly themes: readonly TopicTheme[]
}

// Grouped from the CSV with SHA-256 23b85cb7…, in task tasks/2026-11-17-other-topics/.
export const OTHER_TOPICS: OtherTopics = {
  answered: 18,
  themes: [
    { name: 'Estate planning', description: 'Wills, trusts, passing on wealth', count: 5, lifeChange: false },
    { name: 'Planning software', description: 'For example MaxiFi and Boldin', count: 2, lifeChange: false },
    { name: 'State taxes', description: 'Moving to a state with lower taxes', count: 2, lifeChange: true },
    { name: 'Health and ageing', description: 'Cognitive decline, health and wealth', count: 2, lifeChange: true },
    { name: 'Real estate', description: 'Rental properties, selling a house', count: 2, lifeChange: false },
    {
      name: 'Climate risk',
      description: 'Its effect on a portfolio, and how to hedge it',
      count: 1,
      lifeChange: false,
    },
    { name: 'Early retirement', description: 'FIRE, and topics for those still saving', count: 1, lifeChange: true },
    {
      name: 'Order of withdrawals',
      description: 'Which accounts first, with ACA subsidies and IRMAA',
      count: 1,
      lifeChange: false,
    },
    {
      name: 'Transition to retirement',
      description: 'The money, and staying busy, connected and well',
      count: 1,
      lifeChange: true,
    },
    { name: 'Business ownership', description: 'Owning and selling a small business', count: 1, lifeChange: true },
  ],
}

/** The answers to STRUGGLE_QUESTION, judged by hand. The answers themselves stay off the slides. */
export interface Struggles {
  /** The number of answers judged. It must equal Survey.struggleAnswered. */
  readonly answered: number
  /** The answers that offer a real topic or question (not "not right now", for example). */
  readonly questions: number
  /** The respondents who would present or lead a discussion (yes or maybe) when this was judged. It must equal the survey's count. */
  readonly volunteers: number
  /** The respondents who offered a real question, or would present or lead a discussion, or both. */
  readonly offering: number
}

// Judged from the CSV with SHA-256 23b85cb7…, in task tasks/2026-11-17-meeting-format/.
export const STRUGGLES: Struggles = { answered: 17, questions: 14, volunteers: 10, offering: 20 }

/** The formats that respondents wrote in for FORMAT_QUESTION, summarised. */
export interface FormatWriteIns {
  /** The number of write-ins summarised. It must equal Survey.formatWriteIns. */
  readonly answered: number
  /** One short phrase for each idea, in our own words, as a line on a slide. */
  readonly ideas: readonly string[]
}

// Summarised from the CSV with SHA-256 52a3dad4…, in task tasks/2026-11-17-meeting-format/. The CSV
// b9008b1e… and the CSV 23b85cb7… add no write-in.
export const FORMAT_WRITE_INS: FormatWriteIns = {
  answered: 3,
  ideas: [
    '45-minute talk, then 30 minutes of Q&A',
    '1-hour video or talk, then 30 minutes of discussion',
    'Discussions based on scenarios',
  ],
}

/** The answers to COMMENTS_QUESTION: the short thanks that a slide quotes. */
export interface Comments {
  /** The number of answers read. It must equal Survey.commentsAnswered. */
  readonly answered: number
  /**
   * Short phrases of thanks, quoted or nearly so. Each is generic: no one can
   * be recognised from it. The user agreed to quote them.
   */
  readonly thanks: readonly string[]
}

// Read from the CSV with SHA-256 b9008b1e…, in task tasks/2026-11-17-comments/. The CSV 23b85cb7…
// adds no comment.
export const COMMENTS: Comments = {
  answered: 18,
  thanks: [
    'Thank you',
    'Enjoyed the meetings',
    'Great job!',
    'Thanks for the efforts',
    'Grateful',
    'Having a blast!',
    'Thank you for the many years of education',
    'Comfortable, thanks to Boglehead principles',
    'Great group!',
    'Fantastic job!',
  ],
}
