// Searches for a ramp of a grey, then three blues, with the rules of the
// saffron ramps (PLAN.md, the grey-first entries), against one background.
// On Paper the grey is the lightest level and the blues darken; on Navy, the
// mirror: the grey is the darkest and the blues lighten. The grey's lightness
// is searched too: from the faintest that is 1.3:1 against the background,
// 8 L* towards the blues. The room model is a copy of deck/scripts/colours.ts.
// Branch and bound: the score is the smallest separation of any two levels,
// so a branch stops when one pair is already at or under the best score.
// Usage: node search/blue-ramp.ts [paper | navy] [background hex ...]
const ROOM = 0.3
const LAPTOP = 0

interface Rules {
  readonly backgrounds: readonly string[]
  readonly ink: string
  readonly greyHue: number
  readonly greyChroma: number
  /** True if the blues lighten from the grey (a dark background). */
  readonly rising: boolean
  /** The largest change in chroma between neighbouring blues. */
  readonly chromaStep: number
  readonly chromaMin: number
  readonly chromaMax: number
  readonly hueMin: number
  readonly hueMax: number
  /** Extra limits on the last blue, the one furthest from the grey. */
  readonly endOk: (lightness: number, chroma: number) => boolean
}
// Hues that read as blue: the seen dot #86b6ef is 268, the accent #0964d2 287,
// ColorBrewer's blues 257 to 276. At 300 or more, light colours read as
// lavender, which the user does not want. Paper keeps to 280: from 286 its
// lightest blue reads as periwinkle.
/** The Paper rules, as applied: the dark end not so dark or grey that it reads as black. */
const PAPER: Rules = {
  backgrounds: ['#faf7f0'],
  ink: '#161616',
  greyHue: 273,
  greyChroma: 6,
  rising: false,
  chromaStep: 20,
  chromaMin: 10,
  chromaMax: 80,
  hueMin: 250,
  hueMax: 280,
  endOk: (lightness, chroma) => lightness >= 34 && chroma >= 40,
}
/** The Navy rules: a neutral grey, and chroma 30 to 54, as the Navy saffron ramp. */
const NAVY: Rules = {
  backgrounds: ['#14244a'],
  ink: '#ffffff',
  greyHue: 0,
  greyChroma: 0,
  rising: true,
  chromaStep: 12,
  chromaMin: 30,
  chromaMax: 54,
  hueMin: 250,
  hueMax: 290,
  endOk: () => true,
}
const [modeName = 'paper', ...backgroundArgs] = process.argv.slice(2)
const MODES: Record<string, Rules> = { paper: PAPER, navy: NAVY }
const mode = MODES[modeName]
if (mode === undefined) throw new Error(`no mode "${modeName}"; the modes are paper, navy`)
const rules: Rules = backgroundArgs.length > 0 ? { ...mode, backgrounds: backgroundArgs } : mode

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
/** True if `next` may follow `previous`, one step further from the grey. */
const stepOk = (previous: Candidate, next: Candidate) =>
  (rules.rising ? next.lightness > previous.lightness : next.lightness < previous.lightness) &&
  Math.abs(next.hue - previous.hue) <= 8 &&
  Math.abs(next.chroma - previous.chroma) <= rules.chromaStep
const candidateOf = (lightness: number, chroma: number, hue: number): Candidate | undefined => {
  const linear = linearFromLch(lightness, chroma, hue)
  if (linear === undefined) return undefined
  const hex = hexOf(linear)
  const exact = rgbOf(hex)
  return { lightness, chroma, hue, hex, room: labOf(exact, ROOM), laptop: labOf(exact, LAPTOP) }
}

interface Result {
  readonly grey: Candidate
  readonly blues: readonly Candidate[]
  readonly score: number
}

/** The best grey and three blues against one background. */
const search = (background: readonly number[]): Result | undefined => {
  const candidates: Candidate[] = []
  for (let lightness = 30; lightness <= 96; lightness += 2) {
    for (let chroma = rules.chromaMin; chroma <= rules.chromaMax; chroma += 4) {
      for (let hue = rules.hueMin; hue <= rules.hueMax; hue += 2) {
        const candidate = candidateOf(lightness, chroma, hue)
        if (candidate !== undefined && contrast(rgbOf(candidate.hex), background, ROOM) >= 1.3) candidates.push(candidate)
      }
    }
  }
  // The colours that may follow each colour in the ramp.
  const nextOf = new Map(candidates.map((previous) => [previous, candidates.filter((next) => stepOk(previous, next))]))
  const greys: Candidate[] = []
  const greyStep = rules.rising ? 1 : -1
  for (let lightness = rules.rising ? 1 : 99; lightness >= 1 && lightness <= 99 && greys.length < 9; lightness += greyStep) {
    const grey = candidateOf(lightness, rules.greyChroma, rules.greyHue)
    if (grey !== undefined && contrast(rgbOf(grey.hex), background, ROOM) >= 1.3) greys.push(grey)
  }
  let best: Result | undefined
  for (const grey of greys) {
    const byGrey = candidates
      .filter((candidate) => (rules.rising ? candidate.lightness > grey.lightness : candidate.lightness < grey.lightness))
      .map((candidate) => ({ candidate, fromGrey: separation(candidate.room, grey.room) }))
      .sort((first, second) => second.fromGrey - first.fromGrey)
    for (const { candidate: first, fromGrey } of byGrey) {
      if (fromGrey <= (best?.score ?? 0.3)) break
      for (const second of nextOf.get(first) ?? []) {
        const score2 = Math.min(fromGrey, separation(second.room, grey.room), separation(second.room, first.room))
        if (score2 <= (best?.score ?? 0.3)) continue
        for (const third of nextOf.get(second) ?? []) {
          if (!rules.endOk(third.lightness, third.chroma)) continue
          // Hue moves one way only.
          if ((second.hue - first.hue) * (third.hue - second.hue) < 0) continue
          const score = Math.min(score2, separation(third.room, grey.room), separation(third.room, first.room), separation(third.room, second.room))
          if (score > (best?.score ?? 0.3)) best = { grey, blues: [first, second, third], score }
        }
      }
    }
  }
  return best
}

for (const backgroundHex of rules.backgrounds) {
  const background = rgbOf(backgroundHex)
  const result = search(background)
  const ink = contrast(rgbOf(rules.ink), background, ROOM).toFixed(2)
  console.log(`background ${backgroundHex} (L* ${labOf(background, 0)[0].toFixed(1)}, ink ${ink}:1 in the room)`)
  if (result === undefined) {
    console.log('  no ramp')
    continue
  }
  const levels = [result.grey, ...result.blues]
  const weakest = (key: 'room' | 'laptop') =>
    Math.min(...levels.flatMap((one, index) => levels.slice(index + 1).map((other) => separation(one[key], other[key]))))
  for (const level of levels) {
    const room = contrast(rgbOf(level.hex), background, ROOM).toFixed(2)
    console.log(`  ${level.hex}: L* ${String(level.lightness)}, C ${String(level.chroma)}, h ${String(level.hue)}, ${room}:1 in the room`)
  }
  console.log(`  weakest pair: ${weakest('room').toFixed(2)} in the room, ${weakest('laptop').toFixed(2)} on a laptop`)
}
