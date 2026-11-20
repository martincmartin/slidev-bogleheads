// Searches any hue for a grey-first ramp on Paper, with the Paper & Blue rules
// (PLAN.md, the 2026-11-19 entries): a first level of low chroma (the grey),
// then three colours that darken; among them a hue step of 8 or less, one way
// only, and a chroma step of 20 or less; chroma 10 to the limit; the last
// colour at L* 34 or more and chroma 40 or more; every level 1.3:1 or more
// against the paper in the room. The first level's lightness is searched: from
// the lightest that is 1.3:1, down 8 L*. A generalisation of blue-ramp.ts (its
// Paper mode), which it reproduces for hue 250 to 280. The room model is a copy
// of deck/scripts/colours.ts. Score: the weakest pair in the room.
// Usage: node search/hue-sweep.ts --sweep
//        node search/hue-sweep.ts [--hue-min 250] [--hue-max 280] [--chroma-max 80]
//          [--first-chroma 6] [--first-hue 273]
// --sweep searches each 30-degree hue window, from 0 to 345 in steps of 15.
import { parseArgs } from 'node:util'

const ROOM = 0.3
const LAPTOP = 0
const PAPER = '#faf7f0'
const FLOOR = 1.3

interface Rules {
  readonly hueMin: number
  readonly hueMax: number
  readonly chromaMax: number
  /** The chroma and hue of the first level, the lightest. */
  readonly firstChroma: number
  readonly firstHue: number
}
const DEFAULT_RULES: Rules = { hueMin: 250, hueMax: 280, chromaMax: 80, firstChroma: 6, firstHue: 273 }

const linearOf = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
const rgbOf = (hex: string) => [0, 1, 2].map((index) => linearOf(parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255))
const luminanceOf = (rgb: readonly number[]) => 0.2126 * (rgb[0] ?? 0) + 0.7152 * (rgb[1] ?? 0) + 0.0722 * (rgb[2] ?? 0)
const contrast = (first: readonly number[], second: readonly number[], flare: number) => {
  const [high = 0, low = 0] = [luminanceOf(first), luminanceOf(second)].sort((x, y) => y - x)
  return (high + 0.05 + flare) / (low + 0.05 + flare)
}
const labOf = (linear: readonly number[], flare: number): [number, number, number] => {
  const [r = 0, g = 0, b = 0] = linear.map((value) => (value + flare) / (1 + flare))
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047)
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b)
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}
const separation = (first: readonly number[], second: readonly number[]) =>
  Math.hypot(((first[0] ?? 0) - (second[0] ?? 0)) / 30, Math.hypot((first[1] ?? 0) - (second[1] ?? 0), (first[2] ?? 0) - (second[2] ?? 0)) / 45)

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

interface Candidate {
  readonly lightness: number
  readonly chroma: number
  readonly hue: number
  readonly hex: string
  readonly room: readonly number[]
  readonly laptop: readonly number[]
}
const candidateOf = (lightness: number, chroma: number, hue: number): Candidate | undefined => {
  const linear = linearFromLch(lightness, chroma, hue)
  if (linear === undefined) return undefined
  const hex = hexOf(linear)
  const exact = rgbOf(hex)
  return { lightness, chroma, hue, hex, room: labOf(exact, ROOM), laptop: labOf(exact, LAPTOP) }
}
/** True if `next` may follow `previous`, one step darker. */
const stepOk = (previous: Candidate, next: Candidate) =>
  next.lightness < previous.lightness && Math.abs(next.hue - previous.hue) <= 8 && Math.abs(next.chroma - previous.chroma) <= 20
const endOk = (last: Candidate) => last.lightness >= 34 && last.chroma >= 40

export interface Ramp {
  /** Lightest first: the low-chroma level, then the three colours. */
  readonly levels: readonly Candidate[]
  readonly room: number
  readonly laptop: number
}
const weakest = (levels: readonly Candidate[], key: 'room' | 'laptop') =>
  Math.min(...levels.flatMap((one, index) => levels.slice(index + 1).map((other) => separation(one[key], other[key]))))

/** The best ramp with these rules, or undefined if none scores over 0.3. Branch and bound on the weakest pair. */
export function search(rules: Rules): Ramp | undefined {
  const background = rgbOf(PAPER)
  const passes = (candidate: Candidate) => contrast(rgbOf(candidate.hex), background, ROOM) >= FLOOR
  const candidates: Candidate[] = []
  for (let lightness = 30; lightness <= 96; lightness += 2) {
    for (let chroma = 10; chroma <= rules.chromaMax; chroma += 4) {
      for (let hue = rules.hueMin; hue <= rules.hueMax; hue += 2) {
        const candidate = candidateOf(lightness, chroma, hue)
        if (candidate !== undefined && passes(candidate)) candidates.push(candidate)
      }
    }
  }
  const nextOf = new Map(candidates.map((previous) => [previous, candidates.filter((next) => stepOk(previous, next))]))
  const firsts: Candidate[] = []
  for (let lightness = 99; lightness >= 1 && firsts.length < 9; lightness -= 1) {
    const first = candidateOf(lightness, rules.firstChroma, rules.firstHue)
    if (first !== undefined && passes(first)) firsts.push(first)
  }
  let best: { readonly levels: readonly Candidate[]; readonly score: number } | undefined
  const bound = () => best?.score ?? 0.3
  for (const first of firsts) {
    const byFirst = candidates
      .filter((candidate) => candidate.lightness < first.lightness)
      .map((candidate) => ({ candidate, fromFirst: separation(candidate.room, first.room) }))
      .sort((one, other) => other.fromFirst - one.fromFirst)
    for (const { candidate: second, fromFirst } of byFirst) {
      if (fromFirst <= bound()) break
      for (const third of nextOf.get(second) ?? []) {
        const score3 = Math.min(fromFirst, separation(third.room, first.room), separation(third.room, second.room))
        if (score3 <= bound()) continue
        for (const fourth of nextOf.get(third) ?? []) {
          if (!endOk(fourth)) continue
          // Hue moves one way only.
          if ((third.hue - second.hue) * (fourth.hue - third.hue) < 0) continue
          const score = Math.min(score3, ...[first, second, third].map((level) => separation(fourth.room, level.room)))
          if (score > bound()) best = { levels: [first, second, third, fourth], score }
        }
      }
    }
  }
  return best === undefined ? undefined : { levels: best.levels, room: best.score, laptop: weakest(best.levels, 'laptop') }
}

const describe = (ramp: Ramp | undefined) => {
  if (ramp === undefined) return 'no ramp'
  const levels = ramp.levels.map((level) => `${level.hex} (L* ${String(level.lightness)}, C ${String(level.chroma)}, h ${String(level.hue % 360)})`)
  return `${levels.join(', ')}; weakest pair ${ramp.room.toFixed(2)} in the room, ${ramp.laptop.toFixed(2)} on a laptop`
}

if (import.meta.main) {
  const usage = 'usage: node search/hue-sweep.ts --sweep | [--hue-min N] [--hue-max N] [--chroma-max N] [--first-chroma N] [--first-hue N]'
  const numberOption = { type: 'string' } as const
  try {
    const { values, positionals } = parseArgs({
      options: {
        sweep: { type: 'boolean' },
        'hue-min': numberOption,
        'hue-max': numberOption,
        'chroma-max': numberOption,
        'first-chroma': numberOption,
        'first-hue': numberOption,
      },
      allowPositionals: true,
    })
    if (positionals.length > 0) throw new Error(`unexpected arguments: ${positionals.join(' ')}`)
    const numberOf = (text: string | undefined, fallback: number) => {
      if (text === undefined) return fallback
      const value = Number(text)
      if (!Number.isFinite(value)) throw new Error(`not a number: ${text}`)
      return value
    }
    const rules: Rules = {
      hueMin: numberOf(values['hue-min'], DEFAULT_RULES.hueMin),
      hueMax: numberOf(values['hue-max'], DEFAULT_RULES.hueMax),
      chromaMax: numberOf(values['chroma-max'], DEFAULT_RULES.chromaMax),
      firstChroma: numberOf(values['first-chroma'], DEFAULT_RULES.firstChroma),
      firstHue: numberOf(values['first-hue'], DEFAULT_RULES.firstHue),
    }
    if (values.sweep === true) {
      for (let hueMin = 0; hueMin <= 345; hueMin += 15) {
        console.log(`hue ${String(hueMin)} to ${String(hueMin + 30)}: ${describe(search({ ...rules, hueMin, hueMax: hueMin + 30 }))}`)
      }
    } else {
      console.log(`hue ${String(rules.hueMin)} to ${String(rules.hueMax)}, chroma up to ${String(rules.chromaMax)}: ${describe(search(rules))}`)
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    console.error(usage)
    process.exitCode = 2
  }
}
