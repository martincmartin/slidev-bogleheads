// Steps through the built deck (dist/) in Chromium, Firefox and WebKit, with
// every request outside the deck blocked, and saves a screenshot of each click.
// Run `pnpm build` first. Usage: node scripts/browsers.ts <output-dir>
// Exit status: 0 if every engine showed every click with no page error and no
// outside request, 1 if not, 2 after a usage error.

import { createReadStream } from 'node:fs'
import { mkdir, stat } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import {
  chromium,
  firefox,
  webkit,
  type BrowserType,
  type Page,
} from 'playwright'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))
const ENGINES: readonly BrowserType[] = [chromium, firefox, webkit]
// The Slidev canvas at the deck's aspect ratio, 16:10 (980 × 612.5, see
// docs/venue.md), at 2 device pixels for each CSS px.
const VIEWPORT = { width: 980, height: 613 }
// After a key press, the longest wait for the URL to change. Only the last
// click, which does not move, waits this long.
const STEP_LIMIT_MS = 2000
// The longest wait for the running animations to end (the phrase cloud's take
// about 4 s).
const ANIMATION_LIMIT_MS = 15_000
// A deck with more steps than this does not stop: an error.
const MAX_STEPS = 500

// Page errors that come from the headless browser, not from the deck: Slidev
// asks for a screen wake lock in play mode, and headless Chromium and WebKit
// deny it.
const HEADLESS_ERRORS: readonly RegExp[] = [
  /^Wake Lock permission request denied$/,
  /^NotAllowedError: Permission was denied/,
]

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
}

/** One engine's result: the screenshots, and what went wrong. */
interface EngineResult {
  readonly engine: string
  readonly screenshots: readonly string[]
  readonly pageErrors: readonly string[]
  readonly outsideRequests: readonly string[]
}

/**
 * Serves `root` as a single-page app: a path that is not a file gets
 * index.html.
 */
function serve(root: string): Promise<Server> {
  const server = createServer((request, response) => {
    let path: string
    try {
      path = normalize(
        decodeURIComponent(
          new URL(request.url ?? '/', 'http://localhost').pathname,
        ),
      )
    } catch {
      response.writeHead(400).end()
      return
    }
    const file = join(root, path)
    const send = (target: string): void => {
      response.setHeader(
        'Content-Type',
        CONTENT_TYPES[extname(target)] ?? 'application/octet-stream',
      )
      createReadStream(target)
        .on('error', () => {
          response.writeHead(404).end()
        })
        .pipe(response)
    }
    stat(file).then(
      (info) => {
        send(
          info.isFile() && file.startsWith(root)
            ? file
            : join(root, 'index.html'),
        )
      },
      () => {
        send(join(root, 'index.html'))
      },
    )
  })
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve(server)
    })
  })
}

/**
 * Waits for a step to settle: the fonts, two frames (so that a new transition
 * has started), then each animation.
 */
async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    )
  })
  await page.waitForFunction(
    () =>
      document
        .getAnimations()
        .every((animation) => animation.playState !== 'running'),
    undefined,
    { timeout: ANIMATION_LIMIT_MS },
  )
}

/**
 * Presses the right arrow and waits for the URL to change: false if it did not
 * (the last click).
 */
async function step(page: Page): Promise<boolean> {
  const before = page.url()
  await page.keyboard.press('ArrowRight')
  try {
    await page.waitForFunction((url) => location.href !== url, before, {
      timeout: STEP_LIMIT_MS,
    })
    return true
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') return false
    throw error
  }
}

/** The slide and click in the page's URL, for example "2-3" for /2?clicks=3. */
function position(page: Page): string {
  const url = new URL(page.url())
  return `${url.pathname.slice(1) || '1'}-${url.searchParams.get('clicks') ?? '0'}`
}

async function stepThrough(
  engine: BrowserType,
  origin: string,
  outputDir: string,
): Promise<EngineResult> {
  const browser = await engine.launch()
  const pageErrors: string[] = []
  const outsideRequests: string[] = []
  const screenshots: string[] = []
  try {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 2,
    })
    await context.route('**/*', (route) => {
      if (route.request().url().startsWith(origin)) return route.continue()
      outsideRequests.push(route.request().url())
      return route.abort()
    })
    const page = await context.newPage()
    page.on('pageerror', (error) => {
      if (!HEADLESS_ERRORS.some((pattern) => pattern.test(error.message)))
        pageErrors.push(error.message)
    })
    await page.goto(`${origin}/1`)
    for (let count = 1; ; count++) {
      await settle(page)
      const file = join(outputDir, `${engine.name()}-${position(page)}.png`)
      await page.screenshot({ path: file })
      screenshots.push(file)
      if (!(await step(page))) break
      if (count === MAX_STEPS) {
        pageErrors.push(
          `the deck did not stop after ${String(MAX_STEPS)} steps`,
        )
        break
      }
    }
  } finally {
    await browser.close()
  }
  return {
    engine: engine.name(),
    screenshots,
    pageErrors,
    outsideRequests: [...new Set(outsideRequests)],
  }
}

async function main(): Promise<number> {
  let outputDir: string
  try {
    const { positionals } = parseArgs({ allowPositionals: true })
    const [path] = positionals
    if (path === undefined || positionals.length !== 1)
      throw new Error('bad arguments')
    outputDir = path
  } catch {
    console.error('usage: node scripts/browsers.ts <output-dir>')
    return 2
  }
  try {
    await stat(join(DIST, 'index.html'))
  } catch {
    console.error('dist/index.html is missing: run pnpm build first.')
    return 1
  }
  await mkdir(outputDir, { recursive: true })
  const server = await serve(DIST)
  let failed = false
  try {
    const address = server.address()
    if (address === null || typeof address === 'string')
      throw new Error('the server has no TCP port')
    const origin = `http://127.0.0.1:${String(address.port)}`
    // The engines run at the same time: each has its own browser and file
    // names.
    const outcomes = await Promise.allSettled(
      ENGINES.map((engine) => stepThrough(engine, origin, outputDir)),
    )
    for (const [index, outcome] of outcomes.entries()) {
      if (outcome.status === 'rejected') {
        const reason: unknown = outcome.reason
        console.log(
          `${ENGINES[index]?.name() ?? ''}: failed: ${reason instanceof Error ? reason.message : String(reason)}`,
        )
        failed = true
        continue
      }
      const result = outcome.value
      console.log(
        `${result.engine}: ${String(result.screenshots.length)} screenshots`,
      )
      for (const error of result.pageErrors)
        console.log(`  page error: ${error}`)
      for (const url of result.outsideRequests)
        console.log(`  blocked outside request: ${url}`)
      failed ||=
        result.pageErrors.length > 0 ||
        result.outsideRequests.length > 0 ||
        result.screenshots.length === 0
    }
  } finally {
    server.close()
  }
  return failed ? 1 : 0
}

if (import.meta.main) process.exitCode = await main()
