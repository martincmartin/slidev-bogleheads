import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  ceiling,
  DESIGN_FLARE,
  floor,
  LARGE_TEXT,
  MARK,
  roomContrast,
  roomDeltaE,
  SMALL_MARK_DELTA_E,
  TEXT,
} from './venue.ts'
import type { Role } from './venue.ts'

test('the ceiling is the contrast of black on white in the room', () => {
  assert.equal(ceiling(0), 21)
  assert.ok(Math.abs(ceiling(0.3) - 1.35 / 0.35) < 1e-12)
  assert.ok(Math.abs(roomContrast('#000000', '#ffffff', 0.3) - ceiling(0.3)) < 1e-12)
})

test('a floor is the WCAG floor, but never more than its share of the ceiling', () => {
  assert.equal(floor(TEXT, 0), 4.5)
  assert.ok(Math.abs(floor(TEXT, 0.3) - 0.9 * ceiling(0.3)) < 1e-12)
  assert.equal(floor(MARK, 0), 3)
})

test('room light makes colours closer', () => {
  assert.equal(roomDeltaE('#3987e5', '#3987e5', 0.3), 0)
  assert.ok(roomDeltaE('#86b6ef', '#3987e5', 0.3) < roomDeltaE('#86b6ef', '#3987e5', 0))
})

/** The light-mode tokens of styles/index.css (its :root block), by name. */
function lightTokens(): ReadonlyMap<string, string> {
  const css = readFileSync(new URL('../styles/index.css', import.meta.url), 'utf8')
  const block = /:root\s*\{([^}]*)\}/.exec(css)?.[1]
  if (block === undefined) {
    throw new Error('styles/index.css has no :root block')
  }
  return new Map(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map((match) => [match[1] ?? '', match[2] ?? '']),
  )
}

const tokens = lightTokens()
function token(name: string): string {
  const value = tokens.get(name)
  if (value === undefined) {
    throw new Error(`styles/index.css :root has no --${name} as #rrggbb`)
  }
  return value
}

const LEVELS = [1, 2, 3, 4].map((level) => `chart-approach-${String(level)}`)

/** Each colour of the light mode, what it does, and what it is seen on. */
const USES: readonly { readonly colour: string; readonly on: string; readonly role: Role }[] = [
  { colour: 'chart-ink', on: 'chart-surface', role: TEXT },
  { colour: 'chart-ink-muted', on: 'chart-surface', role: TEXT },
  { colour: 'slidev-theme-primary', on: 'chart-surface', role: LARGE_TEXT },
  { colour: 'chart-rule', on: 'chart-surface', role: MARK },
  { colour: 'chart-bar', on: 'chart-surface', role: MARK },
  ...LEVELS.map((level) => ({ colour: level, on: 'chart-surface', role: MARK })),
  ...LEVELS.map((level) => ({ colour: `${level}-text`, on: level, role: LARGE_TEXT })),
]

for (const use of USES) {
  test(`--${use.colour} on --${use.on} holds the ${use.role.name} floor at the design flare`, () => {
    const contrast = roomContrast(token(use.colour), token(use.on), DESIGN_FLARE)
    const needed = floor(use.role, DESIGN_FLARE)
    assert.ok(contrast >= needed, `${contrast.toFixed(2)}:1, needs ${needed.toFixed(2)}:1`)
  })
}

test('the level colours differ enough in the room to tell small marks apart', () => {
  for (const [index, first] of LEVELS.entries()) {
    for (const second of LEVELS.slice(index + 1)) {
      const difference = roomDeltaE(token(first), token(second), DESIGN_FLARE)
      assert.ok(difference >= SMALL_MARK_DELTA_E, `--${first} and --${second}: ${difference.toFixed(1)}`)
    }
  }
})
