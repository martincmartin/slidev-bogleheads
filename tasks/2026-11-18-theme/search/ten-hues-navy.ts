// The mirror of ten-hues.ts on Navy (`#14244a`, the dropped dark scheme): the
// best ramp in each of ten named hues, lightening from a dark tint (chroma 12)
// of the hue, the faintest level, to the strongest, the lightest. The rules
// of the Paper ramps, mirrored: a 30-degree window centred on the named
// colour's CIELAB hue; lightness rises at each step; among the three colours,
// hue moves one way only, by 8 or less, and chroma by 20 or less; chroma 30 to
// 60 (the user prefers less saturated colours); the last colour at chroma 40
// or more, so that it does not read as white; every level 1.3:1 or more
// against the navy in the room. Scores as ten-hues.ts. The room model is a
// copy of hue-sweep.ts. Usage: node search/ten-hues-navy.ts (about a minute).
const ROOM = 0.3
const NAVY = '#14244a'
const FLOOR = 1.3
type Matrix = readonly (readonly number[])[]
const NORMAL: Matrix = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
const DEUTAN: Matrix = [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]]
const PROTAN: Matrix = [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]]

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
const separation = (first: readonly number[], second: readonly number[]) =>
  Math.hypot(((first[0] ?? 0) - (second[0] ?? 0)) / 30, Math.hypot((first[1] ?? 0) - (second[1] ?? 0), (first[2] ?? 0) - (second[2] ?? 0)) / 45)
const simulate = (rgb: readonly number[], matrix: Matrix) => matrix.map((row) => row.reduce((sum, weight, index) => sum + weight * (rgb[index] ?? 0), 0))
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
  `#${linear.map((value) => Math.round(255 * (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0')).join('')}`
const hueOf = (hex: string) => {
  const [, a = 0, b = 0] = labOf(rgbOf(hex), 0)
  return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
}

interface Candidate {
  readonly lightness: number
  readonly chroma: number
  readonly hue: number
  readonly hex: string
  /** The colour's linear RGB, and its CIELAB in the room for each vision. */
  readonly rgb: readonly number[]
  readonly room: readonly number[]
}
const navy = rgbOf(NAVY)
const candidateOf = (lightness: number, chroma: number, hue: number): Candidate | undefined => {
  const linear = linearFromLch(lightness, chroma, hue)
  if (linear === undefined) return undefined
  const hex = hexOf(linear)
  const rgb = rgbOf(hex)
  if (contrast(rgb, navy) < FLOOR) return undefined
  return { lightness, chroma, hue, hex, rgb, room: labOf(rgb, ROOM) }
}
const stepOk = (previous: Candidate, next: Candidate) =>
  next.lightness > previous.lightness && Math.abs(next.hue - previous.hue) <= 8 && Math.abs(next.chroma - previous.chroma) <= 20
const weakest = (levels: readonly Candidate[], matrix: Matrix, flare: number) => {
  const labs = levels.map((level) => labOf(simulate(level.rgb, matrix), flare))
  return Math.min(...labs.flatMap((one, index) => labs.slice(index + 1).map((other) => separation(one, other))))
}

function search(centre: number): Candidate[] | undefined {
  const colours: Candidate[] = []
  for (let lightness = 20; lightness <= 96; lightness += 2) {
    for (let chroma = 30; chroma <= 60; chroma += 4) {
      for (let hue = centre - 15; hue <= centre + 15; hue += 2) {
        const candidate = candidateOf(lightness, chroma, hue)
        if (candidate !== undefined) colours.push(candidate)
      }
    }
  }
  const nextOf = new Map(colours.map((previous) => [previous, colours.filter((next) => stepOk(previous, next))]))
  const firsts: Candidate[] = []
  for (let lightness = 1; lightness <= 99 && firsts.length < 9; lightness += 1) {
    const first = candidateOf(lightness, 12, centre)
    if (first !== undefined) firsts.push(first)
  }
  let best: { levels: Candidate[]; score: number } | undefined
  const bound = () => best?.score ?? 0.3
  for (const first of firsts) {
    const bySeparation = colours
      .filter((colour) => colour.lightness > first.lightness)
      .map((colour) => ({ colour, fromFirst: separation(colour.room, first.room) }))
      .sort((one, other) => other.fromFirst - one.fromFirst)
    for (const { colour: second, fromFirst } of bySeparation) {
      if (fromFirst <= bound()) break
      for (const third of nextOf.get(second) ?? []) {
        const score3 = Math.min(fromFirst, separation(third.room, first.room), separation(third.room, second.room))
        if (score3 <= bound()) continue
        for (const fourth of nextOf.get(third) ?? []) {
          if (fourth.chroma < 40 || (third.hue - second.hue) * (fourth.hue - third.hue) < 0) continue
          const score = Math.min(score3, ...[first, second, third].map((level) => separation(fourth.room, level.room)))
          if (score > bound()) best = { levels: [first, second, third, fourth], score }
        }
      }
    }
  }
  return best?.levels
}

const HUES = [
  ['red berry', '#980000'], ['crimson', '#dc143c'], ['red', '#ff0000'], ['orange', '#ff9900'], ['yellow', '#ffff00'],
  ['green', '#00ff00'], ['cyan', '#00ffff'], ['cornflower blue', '#4a86e8'], ['blue', '#0000ff'], ['purple', '#9900ff'], ['magenta', '#ff00ff'],
] as const
for (const [name, hex] of HUES) {
  const centre = Math.round(hueOf(hex))
  const levels = search(centre)
  if (levels === undefined) {
    console.log(`${name} (${hex}, hue ${String(centre)}): no ramp scores over 0.3`)
    continue
  }
  const described = levels.map((level) => `${level.hex} (L* ${String(level.lightness)}, C ${String(level.chroma)}, h ${String(level.hue)})`).join(', ')
  console.log(
    `${name} (${hex}, hue ${String(centre)}): ${described}; weakest pair ${weakest(levels, NORMAL, ROOM).toFixed(2)} in the room, ${weakest(levels, NORMAL, 0).toFixed(2)} on a laptop; deutan ${weakest(levels, DEUTAN, ROOM).toFixed(2)}, protan ${weakest(levels, PROTAN, ROOM).toFixed(2)} in the room`,
  )
}
