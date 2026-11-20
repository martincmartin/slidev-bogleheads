// While `pnpm dev` runs, this plugin writes data/summary.json again each time
// survey.csv changes. Vite then updates the slides that import the summary.
// See docs/survey-data.md.
import { defineConfig, type Plugin } from 'vite'
import { CSV_PATH, updateSummary } from './scripts/summarize.ts'

function summarizeOnChange(): Plugin {
  return {
    name: 'summarize-on-change',
    apply: 'serve',
    configureServer(server) {
      // It logs to stderr: Slidev does not show Vite's info messages. On a bad
      // CSV, the slides keep the last good summary.
      const update = (path: string): void => {
        if (path === CSV_PATH) updateSummary()
      }
      server.watcher.add(CSV_PATH)
      server.watcher.on('add', update)
      server.watcher.on('change', update)
    },
  }
}

export default defineConfig({
  plugins: [summarizeOnChange()],
  // The theme's colours are shared by the talks, in ../theme/palette.css
  // (styles/index.css imports it). The dev server serves only the deck's own
  // directory unless it is allowed more; Slidev adds this list to its own.
  server: { fs: { allow: ['../theme'] } },
})
