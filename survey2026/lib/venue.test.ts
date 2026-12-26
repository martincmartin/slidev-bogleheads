import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  ceiling,
  DESIGN_FLARE,
  floor,
  LEVEL_FLOOR,
  MARK,
  relativeLuminance,
  roomContrast,
  TEXT,
} from './venue.ts'
import type { Role } from './venue.ts'

test('the ceiling is the contrast of black on white in the room', () => {
  assert.equal(ceiling(0), 21)
  assert.ok(Math.abs(ceiling(0.3) - 1.35 / 0.35) < 1e-12)
  assert.ok(
    Math.abs(roomContrast('#000000', '#ffffff', 0.3) - ceiling(0.3)) < 1e-12,
  )
})

test('a floor is the WCAG floor, but never more than its share of the ceiling', () => {
  assert.equal(floor(TEXT, 0), 4.5)
  assert.ok(Math.abs(floor(TEXT, 0.3) - 0.9 * ceiling(0.3)) < 1e-12)
  assert.equal(floor(MARK, 0), 3)
})

/**
 * The theme's colours (../theme/palette.css, its :root block), by role. A role
 * whose value is another role, var(--palette-<role>), gets that role's colour.
 */
function paletteColours(): ReadonlyMap<string, string> {
  const css = readFileSync(
    new URL('../../theme/palette.css', import.meta.url),
    'utf8',
  )
  const block = /:root\s*\{([^}]*)\}/.exec(css)?.[1]
  if (block === undefined) {
    throw new Error('theme/palette.css has no :root block')
  }
  const values = new Map(
    [...block.matchAll(/--palette-([\w-]+):\s*([^;]+);/g)].map((match) => [
      match[1] ?? '',
      (match[2] ?? '').trim(),
    ]),
  )
  const resolve = (role: string, seen: readonly string[]): string => {
    const value = values.get(role)
    if (value === undefined || seen.includes(role)) {
      throw new Error(
        `theme/palette.css: --palette-${role} is missing or refers to itself`,
      )
    }
    const reference = /^var\(--palette-([\w-]+)\)$/.exec(value)?.[1]
    return reference === undefined ? value : resolve(reference, [...seen, role])
  }
  return new Map([...values.keys()].map((role) => [role, resolve(role, [])]))
}

const palette = paletteColours()
function colour(role: string): string {
  const value = palette.get(role)
  if (value === undefined || !/^#[0-9a-f]{6}$/i.test(value)) {
    throw new Error(
      `theme/palette.css :root has no --palette-${role} as #rrggbb`,
    )
  }
  return value
}

/**
 * Each colour that has a floor, what it does, and what it is seen on. Not
 * here: the accent, which is under the large-text floor by choice (in this
 * room no colour both holds it and looks different from the ink:
 * ../tasks/2026-11-18-theme/PLAN.md), and the panel, which only separates
 * an area.
 */
const USES: readonly {
  readonly colour: string
  readonly on: string
  readonly role: Role
}[] = [
  { colour: 'ink', on: 'background', role: TEXT },
  { colour: 'muted', on: 'background', role: TEXT },
  { colour: 'neutral', on: 'background', role: MARK },
]

for (const use of USES) {
  test(`--palette-${use.colour} on --palette-${use.on} holds the ${use.role.name} floor at the design flare`, () => {
    const contrast = roomContrast(
      colour(use.colour),
      colour(use.on),
      DESIGN_FLARE,
    )
    const needed = floor(use.role, DESIGN_FLARE)
    assert.ok(
      contrast >= needed,
      `${contrast.toFixed(2)}:1, needs ${needed.toFixed(2)}:1`,
    )
  })
}

const LEVELS = [1, 2, 3, 4].map((level) => `sequential-${String(level)}`)

// The bars are large areas, like the wedges of a pie: they need the level
// floor, not the mark floor. A featured bar is the accent: a large area too.
for (const role of ['data', 'accent']) {
  test(`--palette-${role}, a colour of bars, is visible on the background`, () => {
    const contrast = roomContrast(
      colour(role),
      colour('background'),
      DESIGN_FLARE,
    )
    assert.ok(
      contrast >= LEVEL_FLOOR,
      `${contrast.toFixed(2)}:1, needs ${String(LEVEL_FLOOR)}:1`,
    )
  })
}

test('each level of the ordered scale is visible on the background, and darker than the one before', () => {
  const background = colour('background')
  for (const level of LEVELS) {
    const contrast = roomContrast(colour(level), background, DESIGN_FLARE)
    assert.ok(
      contrast >= LEVEL_FLOOR,
      `--palette-${level}: ${contrast.toFixed(2)}:1, needs ${String(LEVEL_FLOOR)}:1`,
    )
  }
  for (const [index, level] of LEVELS.slice(1).entries()) {
    const before = LEVELS[index] ?? ''
    assert.ok(
      relativeLuminance(colour(level)) < relativeLuminance(colour(before)),
      `--palette-${level} is not darker than --palette-${before}`,
    )
  }
})
