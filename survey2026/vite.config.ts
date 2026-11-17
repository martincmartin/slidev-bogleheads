// While `pnpm dev` runs, this plugin writes data/summary.json again each time
// survey.csv changes. Vite then updates the slides that import the summary.
// See docs/survey-data.md.
import { defineConfig, type Plugin } from 'vite'
import { CSV_PATH, SUMMARY_PATH, summaryText, writeSummary } from './scripts/summarize.ts'

function summarizeOnChange(): Plugin {
  return {
    name: 'summarize-on-change',
    apply: 'serve',
    configureServer(server) {
      const update = (path: string): void => {
        if (path !== CSV_PATH) return
        try {
          // To stderr, as the CLI does: Slidev does not show Vite's info messages.
          if (writeSummary(summaryText(CSV_PATH), SUMMARY_PATH)) console.error('summarize: wrote data/summary.json')
        } catch (error) {
          // The slides keep the last good summary. The message names the bad response or column.
          console.error(`summarize: ${error instanceof Error ? error.message : String(error)}`)
        }
      }
      server.watcher.add(CSV_PATH)
      server.watcher.on('add', update)
      server.watcher.on('change', update)
    },
  }
}

export default defineConfig({ plugins: [summarizeOnChange()] })
