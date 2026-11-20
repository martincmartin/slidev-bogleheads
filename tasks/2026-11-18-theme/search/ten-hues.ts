// The best ramp in each of ten named hues (the Google Slides palette, with
// crimson), on Paper, with the rules of hue-sweep.ts (which it imports): a
// 30-degree window centred on the named colour's CIELAB hue, and the first
// level a pale tint (chroma 12) of that hue, as the ramp in use has. For each,
// the weakest pair in the room and on a laptop, and in the room for simulated
// deuteranopia and protanopia (the matrices of colour-blind.ts). Two chroma
// limits: 80 (the searches' default) and 60 (the user prefers less
// saturated colours). Usage: node search/ten-hues.ts (about 2 minutes).
import { search } from './hue-sweep.ts'

const ROOM = 0.3
type Matrix = readonly (readonly number[])[]
const DEUTAN: Matrix = [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]]
const PROTAN: Matrix = [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]]

const linearOf = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
const rgbOf = (hex: string) => [0, 1, 2].map((index) => linearOf(parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255))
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
const weakest = (hexes: readonly string[], matrix: Matrix) => {
  const labs = hexes.map((hex) => labOf(simulate(rgbOf(hex), matrix), ROOM))
  return Math.min(...labs.flatMap((one, index) => labs.slice(index + 1).map((other) => separation(one, other))))
}
/** CIELAB hue of an sRGB colour, in degrees. */
const hueOf = (hex: string) => {
  const [, a = 0, b = 0] = labOf(rgbOf(hex), 0)
  return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
}

const HUES = [
  ['red berry', '#980000'], ['crimson', '#dc143c'], ['red', '#ff0000'], ['orange', '#ff9900'], ['yellow', '#ffff00'],
  ['green', '#00ff00'], ['cyan', '#00ffff'], ['cornflower blue', '#4a86e8'], ['blue', '#0000ff'], ['purple', '#9900ff'], ['magenta', '#ff00ff'],
] as const

for (const [name, hex] of HUES) {
  const centre = Math.round(hueOf(hex))
  for (const chromaMax of [80, 60]) {
    const ramp = search({ hueMin: centre - 15, hueMax: centre + 15, chromaMax, firstChroma: 12, firstHue: centre })
    if (ramp === undefined) {
      console.log(`${name} (${hex}, hue ${String(centre)}), chroma up to ${String(chromaMax)}: no ramp scores over 0.3`)
      continue
    }
    const hexes = ramp.levels.map((level) => level.hex)
    const levels = ramp.levels.map((level) => `${level.hex} (L* ${String(level.lightness)}, C ${String(level.chroma)}, h ${String(level.hue)})`).join(', ')
    console.log(
      `${name} (${hex}, hue ${String(centre)}), chroma up to ${String(chromaMax)}: ${levels}; weakest pair ${ramp.room.toFixed(2)} in the room, ${ramp.laptop.toFixed(2)} on a laptop; deutan ${weakest(hexes, DEUTAN).toFixed(2)}, protan ${weakest(hexes, PROTAN).toFixed(2)} in the room`,
    )
  }
}
