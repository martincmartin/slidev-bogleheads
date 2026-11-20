// Accent text on Paper, next to the blue ramp (PLAN.md, 2026-11-20). For each
// hue, the colour with the best balance: the smaller of (room contrast against
// the paper / 3.00, the large-text floor) and (separation from the ink / 1),
// the measure of the 2026-11-18 entry. Also its separation from the nearest
// blue-ramp level (can it mark one item on a blue chart?), and both
// separations for simulated deuteranopia (Machado et al. 2009, severity 1).
// The room model is a copy of deck/scripts/colours.ts.
// Usage: node search/accent-sweep.ts [--chroma-max 150] [--hue 40 ...]
//        node search/accent-sweep.ts --colour '#bd7300' ...
//        node search/accent-sweep.ts --darken '#f5be41'
// With no --hue, every 10 degrees. --colour scores the colours given.
// --darken keeps a colour's hue and chroma (or the gamut's limit) at L* 70 to 40.
import { parseArgs } from 'node:util'

const ROOM = 0.3
const PAPER = '#faf7f0'
const INK = '#161616'
const BLUE_RAMP = ['#c7ccd7', '#95befa', '#4586e3', '#175092']
const LARGE_FLOOR = 3

type Matrix = readonly (readonly number[])[]
const NORMAL: Matrix = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
const DEUTAN: Matrix = [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]]

const linearOf = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
const rgbOf = (hex: string) => [0, 1, 2].map((index) => linearOf(parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255))
const luminanceOf = (rgb: readonly number[]) => 0.2126 * (rgb[0] ?? 0) + 0.7152 * (rgb[1] ?? 0) + 0.0722 * (rgb[2] ?? 0)
const contrast = (first: readonly number[], second: readonly number[]) => {
  const [high = 0, low = 0] = [luminanceOf(first), luminanceOf(second)].sort((x, y) => y - x)
  return (high + 0.05 + ROOM) / (low + 0.05 + ROOM)
}
const labOf = (linear: readonly number[], flare: number): [number, number, number] => {
  const [r = 0, g = 0, b = 0] = linear.map((value) => (Math.min(1, Math.max(0, value)) + flare) / (1 + flare))
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047)
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b)
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}
const simulate = (rgb: readonly number[], matrix: Matrix) => matrix.map((row) => row.reduce((sum, weight, index) => sum + weight * (rgb[index] ?? 0), 0))
const separation = (first: readonly number[], second: readonly number[], matrix: Matrix) => {
  const [one, other] = [labOf(simulate(first, matrix), ROOM), labOf(simulate(second, matrix), ROOM)]
  return Math.hypot((one[0] - other[0]) / 30, Math.hypot(one[1] - other[1], one[2] - other[2]) / 45)
}
/** sRGB linear values of a CIELAB colour (D65), or undefined if out of gamut. */
const linearFromLch = (lightness: number, chroma: number, hue: number): number[] | undefined => {
  const a = chroma * Math.cos((hue * Math.PI) / 180)
  const b = chroma * Math.sin((hue * Math.PI) / 180)
  const fy = (lightness + 16) / 116
  const inverse = (t: number) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787)
  const x = 0.95047 * inverse(fy + a / 500)
  const y = inverse(fy)
  const z = 1.08883 * inverse(fy - b / 200)
  const rgb = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z]
  return rgb.every((value) => value >= -0.0005 && value <= 1.0005) ? rgb.map((value) => Math.min(1, Math.max(0, value))) : undefined
}
const hexOf = (linear: readonly number[]) =>
  `#${linear
    .map((value) => Math.round(255 * (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055)))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`
const lchOf = (hex: string) => {
  const [lightness, a, b] = labOf(rgbOf(hex), 0)
  return { lightness, chroma: Math.hypot(a, b), hue: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 }
}

export interface Score {
  readonly hex: string
  readonly contrast: number
  readonly fromInk: number
  readonly fromRamp: number
  readonly fromInkDeutan: number
  readonly fromRampDeutan: number
}
const [paper, ink, ramp] = [rgbOf(PAPER), rgbOf(INK), BLUE_RAMP.map(rgbOf)]
export function score(hex: string): Score {
  const rgb = rgbOf(hex)
  const fromRamp = (matrix: Matrix) => Math.min(...ramp.map((level) => separation(rgb, level, matrix)))
  return {
    hex,
    contrast: contrast(rgb, paper),
    fromInk: separation(rgb, ink, NORMAL),
    fromRamp: fromRamp(NORMAL),
    fromInkDeutan: separation(rgb, ink, DEUTAN),
    fromRampDeutan: fromRamp(DEUTAN),
  }
}
export const balance = (scored: Score) => Math.min(scored.contrast / LARGE_FLOOR, scored.fromInk)

/** The colour of this hue with the best balance, or undefined if none is in gamut. */
export function bestOfHue(hue: number, chromaMax: number): Score | undefined {
  let best: Score | undefined
  for (let lightness = 25; lightness <= 75; lightness += 0.5) {
    for (let chroma = 0; chroma <= chromaMax; chroma += 1) {
      const linear = linearFromLch(lightness, chroma, hue)
      if (linear === undefined) continue
      const scored = score(hexOf(linear))
      if (best === undefined || balance(scored) > balance(best)) best = scored
    }
  }
  return best
}

/** The colour at each L* from 70 to 40, with its hue, and its chroma or the gamut's limit. */
export function darkened(hex: string): Score[] {
  const { chroma, hue } = lchOf(hex)
  const result: Score[] = []
  for (let lightness = 70; lightness >= 40; lightness -= 5) {
    for (let reduced = Math.round(chroma); reduced >= 0; reduced -= 1) {
      const linear = linearFromLch(lightness, reduced, hue)
      if (linear !== undefined) {
        result.push(score(hexOf(linear)))
        break
      }
    }
  }
  return result
}

const describe = (scored: Score) => {
  const { lightness, chroma, hue } = lchOf(scored.hex)
  const lch = `L* ${lightness.toFixed(0)}, C ${chroma.toFixed(0)}, h ${hue.toFixed(0)}`
  return `${scored.hex} (${lch}): balance ${(balance(scored) * 100).toFixed(0)} % (text ${scored.contrast.toFixed(2)}:1, from ink ${scored.fromInk.toFixed(2)}), from ramp ${scored.fromRamp.toFixed(2)}; deuteranopia: from ink ${scored.fromInkDeutan.toFixed(2)}, from ramp ${scored.fromRampDeutan.toFixed(2)}`
}

if (import.meta.main) {
  const usage = "usage: node search/accent-sweep.ts [--chroma-max N] [--hue N ...] | --colour '#rrggbb' ... | --darken '#rrggbb'"
  try {
    const { values, positionals } = parseArgs({
      options: {
        'chroma-max': { type: 'string' },
        hue: { type: 'string', multiple: true },
        colour: { type: 'string', multiple: true },
        darken: { type: 'string' },
      },
      allowPositionals: true,
    })
    if (positionals.length > 0) throw new Error(`unexpected arguments: ${positionals.join(' ')}`)
    const hexes = [...(values.colour ?? []), ...(values.darken === undefined ? [] : [values.darken])]
    const badHex = hexes.find((hex) => !/^#[0-9a-f]{6}$/i.test(hex))
    if (badHex !== undefined) throw new Error(`not a #rrggbb colour: ${badHex}`)
    if (values.darken !== undefined) {
      for (const scored of darkened(values.darken)) console.log(describe(scored))
    } else if (values.colour !== undefined) {
      for (const hex of values.colour) console.log(describe(score(hex.toLowerCase())))
    } else {
      const chromaMax = Number(values['chroma-max'] ?? '150')
      const hues = values.hue?.map(Number) ?? Array.from({ length: 36 }, (_unused, index) => index * 10)
      if (!Number.isFinite(chromaMax) || hues.some((hue) => !Number.isFinite(hue))) throw new Error('--chroma-max and --hue take numbers')
      for (const hue of hues) {
        const best = bestOfHue(hue, chromaMax)
        console.log(`hue ${String(hue)}: ${best === undefined ? 'none in gamut' : describe(best)}`)
      }
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    console.error(usage)
    process.exitCode = 2
  }
}
