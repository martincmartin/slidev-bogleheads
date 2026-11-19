// Serves dist/, loads each slide in Chromium, Firefox and WebKit with outside
// requests blocked, and saves a screenshot of each. Prints outside requests and
// page errors. Usage: node scripts/shots.ts <output directory>
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'

const [out] = process.argv.slice(2)
if (out === undefined) {
  console.error('usage: node scripts/shots.ts <output directory>')
  process.exit(2)
}
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const slidesText = await readFile(fileURLToPath(new URL('../slides.md', import.meta.url)), 'utf8')
const count = 1 + (slidesText.match(/^layout: sample$/gm) ?? []).length
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' }
const server = createServer((request, response) => {
  const path = (request.url ?? '/').split('?')[0] ?? '/'
  readFile(join(dist, path))
    .then((body) => {
      response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' })
      response.end(body)
    })
    .catch(async () => {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end(await readFile(join(dist, 'index.html')))
    })
})
await new Promise<void>((resolve) => server.listen(4180, resolve))
try {
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch()
    try {
      const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } })
      const outside: string[] = []
      await context.route('**/*', (route) => {
        const url = route.request().url()
        if (url.startsWith('http://localhost:4180/')) return route.continue()
        outside.push(url)
        return route.abort()
      })
      const page = await context.newPage()
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      for (let slide = 1; slide <= count; slide++) {
        await page.goto(`http://localhost:4180/${String(slide)}`)
        const layout = page.locator(`.slidev-page-${String(slide)} .slidev-layout`).first()
        await layout.waitFor()
        await page.evaluate(() => document.fonts.ready.then(() => undefined))
        await layout.screenshot({ path: join(out, `${engine.name()}-${String(slide).padStart(2, '0')}.png`) })
      }
      const realErrors = errors.filter((message) => !/Wake Lock|NotAllowedError/.test(message))
      console.log(`${engine.name()}: ${String(count)} slides, outside requests ${String(outside.length)}, other page errors ${String(realErrors.length)} ${realErrors.join(' | ')}`)
    } finally {
      await browser.close()
    }
  }
} finally {
  server.close()
}
