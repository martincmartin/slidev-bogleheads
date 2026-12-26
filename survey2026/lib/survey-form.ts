// The survey form: the questions that the charts use, with their answers in
// the form's order. scripts/summarize.ts checks survey.csv against this file,
// and the deck reads it. See docs/survey-data.md.

export const APPROACH_QUESTION =
  'Which approach to a Bogleheads talk would you most prefer?'

/** An answer to a yes-or-no question of the form. */
export interface Choice {
  /** The answer text, as in the CSV. */
  readonly answer: string
  /** For a slide, for example "maybe". */
  readonly shortName: string
  /** True for "Yes" and "Maybe". */
  readonly positive: boolean
}

export const PRESENTING_QUESTION =
  'Would you be interested in presenting on or leading a discussion about a financial topic?'

/** The answers to PRESENTING_QUESTION, in the form's order. */
export const PRESENTING_ANSWERS: readonly Choice[] = [
  { answer: 'Yes', shortName: 'yes', positive: true },
  {
    answer: "Maybe -- I'd be interested in discussing possibilities",
    shortName: 'maybe',
    positive: true,
  },
  { answer: 'No', shortName: 'no', positive: false },
]

export const PLANNING_QUESTION =
  "Would you be willing to help plan Boston Bogleheads' quarterly financial education programs?"

/** The answers to PLANNING_QUESTION, in the form's order. */
export const PLANNING_ANSWERS: readonly Choice[] = [
  { answer: 'Yes', shortName: 'yes', positive: true },
  {
    answer: "Maybe -- I'd like to learn more",
    shortName: 'maybe',
    positive: true,
  },
  {
    answer: "No, but I'm happy to suggest ideas",
    shortName: 'ideas',
    positive: false,
  },
  { answer: 'No', shortName: 'no', positive: false },
]

/**
 * A multi-select question: a respondent can tick several options, and write in
 * another.
 */
export const FORMAT_QUESTION =
  'Format: How would you prefer our meetings to be structured?\nSelect all you prefer, you can select more than one.'

export interface FormatOption {
  /** The option text, as in the CSV. */
  readonly answer: string
  /**
   * True if the members talk with each other (not only a speaker who talks).
   */
  readonly discussion: boolean
}

/** The talk with Q&A: the format that the slides call "the talk". */
export const TALK_FORMAT: FormatOption = {
  answer: '60 to 90-minute presentation + 15-minute Q&A',
  discussion: false,
}

/** The options of FORMAT_QUESTION, in the form's order. */
export const FORMAT_OPTIONS: readonly FormatOption[] = [
  TALK_FORMAT,
  { answer: 'Panel discussion with multiple speakers', discussion: false },
  {
    answer:
      'Group discussion of personal situations or topics submitted anonymously',
    discussion: true,
  },
  { answer: 'Informal member discussion / Open roundtable', discussion: true },
]

/**
 * A free-text question. The summary counts its answers only; lib/free-text.ts
 * summarises them.
 */
export const COMMENTS_QUESTION = 'Any other comments/feedback?'

/**
 * A free-text question. The summary counts its answers only; lib/free-text.ts
 * summarises them.
 */
export const STRUGGLE_QUESTION =
  'Is there a financial topic or question that you are currently struggling with that you would be willing to share with the group?'

/**
 * A free-text question. The summary counts its answers only; lib/free-text.ts
 * groups them.
 */
export const OTHER_TOPICS_QUESTION =
  "Optional - Any other topics you'd be interested in?"

/** The answers to APPROACH_QUESTION, from the least to the most advanced. */
export const APPROACH_ANSWERS: readonly string[] = [
  'Foundational and accessible — Spend most of the time making the concepts clear and building a solid understanding, with some discussion of next steps.',
  'Foundations + intermediate — Clearly explain the fundamentals, then spend substantial time on intermediate material.',
  'Mostly intermediate/deeper — Briefly establish the fundamentals, then focus primarily on applications, evidence, trade-offs, and deeper insights.',
  'Advanced — Assume familiarity with the fundamentals and focus primarily on sophisticated strategies, nuances, and competing approaches.',
]

export interface InterestLevel {
  /** The answer text in the CSV. An empty string is no answer. */
  readonly answer: string
  /**
   * The name on a chart's scale, where a caption gives the rest ("Interest in
   * attending").
   */
  readonly shortName: string
  /** The score that ranks the talks. */
  readonly score: number
}

/**
 * The answers to each interest question, from the least to the most interest.
 */
export const INTEREST_LEVELS: readonly InterestLevel[] = [
  { answer: '', shortName: 'No answer', score: 0 },
  { answer: 'Unlikely to attend', shortName: 'Unlikely', score: 0 },
  { answer: 'Might attend', shortName: 'Might', score: 1 },
  { answer: 'Probably attend', shortName: 'Probably', score: 2 },
  { answer: 'Definitely attend', shortName: 'Definitely', score: 3 },
]

export interface TalkTopic {
  /** The text in the [] of the column title. */
  readonly topic: string
  /** The name on a slide that has no space for the topic. */
  readonly shortName: string
}

const INTEREST_COLUMN_PREFIX =
  'How interested are you in attending each of these talks? ['
const INTEREST_COLUMN_SUFFIX = ']'

/** The column title of the interest question for a topic. */
export function interestColumn(topic: string): string {
  return INTEREST_COLUMN_PREFIX + topic + INTEREST_COLUMN_SUFFIX
}

/** The topic of an interest column, or undefined for another column. */
export function topicOfColumn(column: string): string | undefined {
  if (
    !column.startsWith(INTEREST_COLUMN_PREFIX) ||
    !column.endsWith(INTEREST_COLUMN_SUFFIX)
  ) {
    return undefined
  }
  return column.slice(
    INTEREST_COLUMN_PREFIX.length,
    -INTEREST_COLUMN_SUFFIX.length,
  )
}

export const WITHDRAWAL_RATES: TalkTopic = {
  topic:
    'Safe Withdrawal Rates: The 4% Rule, When to Retire, Withdrawal Strategies & Sequence of Returns',
  shortName: 'Withdrawal Rates',
}

export const ROTH_CONVERSIONS: TalkTopic = {
  topic: 'Roth Conversions',
  shortName: 'Roth Conversions',
}

/** The talks of the interest questions, in the form's order. */
export const TALKS: readonly TalkTopic[] = [
  {
    topic: 'Asset Allocation: What Percentage Should Be in Stocks vs. Bonds?',
    shortName: 'Asset Allocation',
  },
  WITHDRAWAL_RATES,
  {
    topic:
      'Emotions and Investing: Financial News, FOMO, Panic Selling & Staying the Course',
    shortName: 'Emotions',
  },
  {
    topic: "If AI's So Smart, Should I Still Index?",
    shortName: 'AI vs. Indexing',
  },
  { topic: 'REITs: Real Estate Investment Trusts', shortName: 'REITs' },
  {
    topic: 'How to Write an Investment Policy Statement',
    shortName: 'Policy Statement',
  },
  {
    topic: 'Understanding Disability & Life Insurance',
    shortName: 'Disability & Life Ins.',
  },
  { topic: 'Understanding Bonds', shortName: 'Bonds' },
  { topic: 'Understanding Stocks', shortName: 'Stocks' },
  { topic: 'Tax Planning & Estimated Taxes', shortName: 'Taxes' },
  { topic: 'Tax-Loss Harvesting', shortName: 'Tax-Loss Harvesting' },
  { topic: 'Buying a House', shortName: 'Buying a House' },
  { topic: 'Social Security', shortName: 'Social Security' },
  { topic: 'Gold Investing', shortName: 'Gold' },
  { topic: 'Long-Term Care Insurance', shortName: 'Long-Term Care' },
  { topic: 'Navigating Medicare', shortName: 'Medicare' },
  {
    topic:
      'Sharing Financial Resources: Books, Blogs, Podcasts, Videos, Emails, Social Media, etc.',
    shortName: 'Resources',
  },
  ROTH_CONVERSIONS,
  { topic: 'Required Minimum Distributions (RMDs)', shortName: 'RMDs' },
  { topic: 'Charitable Giving Strategies', shortName: 'Charitable Giving' },
  { topic: 'Annuities', shortName: 'Annuities' },
  { topic: 'TIPS', shortName: 'TIPS' },
  { topic: 'Cybersecurity', shortName: 'Cybersecurity' },
  {
    topic:
      'Open Discussion: Sharing Financial Questions, Challenges & Brainstorming With Other Members',
    shortName: 'Open Discussion',
  },
  {
    topic: 'Understanding the Basic Philosophies of Boglehead Investing',
    shortName: 'Boglehead Basics',
  },
]

/**
 * Sets of talks that a ranking lists as a tie, in the form's order, although
 * their scores differ by a little: the data cannot separate them (`rankTalks`
 * in lib/survey.ts). Test a set before you add it (docs/survey-data.md,
 * "Interest score").
 */
export const TIED_TALKS: readonly (readonly TalkTopic[])[] = [
  [WITHDRAWAL_RATES, ROTH_CONVERSIONS],
]
