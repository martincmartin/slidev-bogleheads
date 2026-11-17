// The survey results that the slides show.

import summary from '../data/summary.json' with { type: 'json' }
import { loadSurvey } from './survey.ts'

export const survey = loadSurvey(summary)
