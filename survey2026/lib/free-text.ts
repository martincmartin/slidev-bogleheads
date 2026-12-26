// Free-text answers, summarised by hand in our own words: no answer text.
// Each summary records how many answers it covers. When that number in
// data/summary.json changes, a test fails: summarise the answers again. See
// docs/survey-data.md.

/**
 * A theme of OTHER_TOPICS_QUESTION, and the number of respondents who named it.
 */
export interface TopicTheme {
  readonly name: string
  readonly description: string
  /**
   * The number of respondents whose answer is in this theme. One answer can be
   * in two themes.
   */
  readonly count: number
  /**
   * The theme starts from a change in life: retiring, moving, aging, becoming
   * single. Judged by hand.
   */
  readonly lifeChange: boolean
}

export interface OtherTopics {
  /**
   * The number of answers that were grouped. It must equal
   * Survey.otherTopicsAnswered.
   */
  readonly answered: number
  /** The themes that two or more respondents named, most named first. */
  readonly themes: readonly TopicTheme[]
  /**
   * The number of other topics, each from one respondent. The task lists them.
   */
  readonly singles: number
}

// Grouped from the CSV with SHA-256 04e6a006…, in task
// tasks/2026-12-25-late-responses/. Among themes with the same count, those
// about a life change come first, so that their bars are together.
export const OTHER_TOPICS: OtherTopics = {
  answered: 27,
  themes: [
    {
      name: 'Estate planning',
      description: 'Wills, trusts, passing on wealth',
      count: 7,
      lifeChange: false,
    },
    {
      name: 'Health and aging',
      description: 'Where to live, care, cognitive decline',
      count: 4,
      lifeChange: true,
    },
    {
      name: 'Retiring',
      description: 'Early, or the move from work to retirement',
      count: 2,
      lifeChange: true,
    },
    {
      name: 'Newly single',
      description: 'Taxes and finances after a death or divorce',
      count: 2,
      lifeChange: true,
    },
    {
      name: 'State taxes',
      description: 'Moving to a state with lower taxes',
      count: 2,
      lifeChange: true,
    },
    {
      name: 'Retirement income',
      description: 'Which accounts first, and a steady income',
      count: 2,
      lifeChange: false,
    },
    {
      name: 'Planning software',
      description: 'For example MaxiFi and Boldin',
      count: 2,
      lifeChange: false,
    },
    {
      name: 'Real estate',
      description: 'Rental properties, selling a house',
      count: 2,
      lifeChange: false,
    },
  ],
  singles: 5,
}

/** A theme of the answers to STRUGGLE_QUESTION. */
export interface StruggleTheme {
  readonly name: string
  /**
   * The number of respondents whose question is in this theme. One question can
   * be in two themes, or in none.
   */
  readonly count: number
}

/**
 * The answers to STRUGGLE_QUESTION, judged by hand. The answers themselves stay
 * off the slides: a slide shows only the themes.
 */
export interface Struggles {
  /** The number of answers judged. It must equal Survey.struggleAnswered. */
  readonly answered: number
  /**
   * The answers that offer a real topic or question (not "not right now", for
   * example).
   */
  readonly questions: number
  /**
   * The themes of the real questions that a slide shows, most named first. The
   * user left out two: taxes, and advisors.
   */
  readonly themes: readonly StruggleTheme[]
  /**
   * The respondents who would present or lead a discussion (yes or maybe) when
   * this was judged. It must equal the survey's count.
   */
  readonly volunteers: number
  /**
   * The respondents who offered a real question, or would present or lead a
   * discussion, or both.
   */
  readonly offering: number
}

// Judged from the CSV with SHA-256 04e6a006…, in task
// tasks/2026-12-25-late-responses/.
export const STRUGGLES: Struggles = {
  answered: 25,
  questions: 22,
  themes: [
    {
      name: 'Nuts and bolts of what to hold, and where — Rebalancing, changing asset allocation, which funds in pre-tax vs. Roth vs. taxable accounts',
      count: 11,
    },
    {
      name: 'Retiring and drawing down — Whether to retire early, how to draw down assets, health insurance before Medicare',
      count: 6,
    },
    {
      name: 'Estate and gifting — Transferring wealth while minimizing taxes',
      count: 4,
    },
    {
      name: 'Uninvolved spouse — Making sure they’re taken care of',
      count: 3,
    },
  ],
  volunteers: 14,
  offering: 30,
}

/** The formats that respondents wrote in for FORMAT_QUESTION, summarised. */
export interface FormatWriteIns {
  /**
   * The number of write-ins summarised. It must equal Survey.formatWriteIns.
   */
  readonly answered: number
  /** One short phrase for each idea, in our own words, as a line on a slide. */
  readonly ideas: readonly string[]
}

// Summarised from the CSV with SHA-256 52a3dad4…, in task
// tasks/2026-11-17-meeting-format/. The later CSVs, up to 04e6a006…, add no
// write-in.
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

// Read from the CSV with SHA-256 04e6a006…, in task
// tasks/2026-12-25-late-responses/. The phrases are from the CSV with SHA-256
// b9008b1e…, in task tasks/2026-11-17-comments/.
export const COMMENTS: Comments = {
  answered: 24,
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
