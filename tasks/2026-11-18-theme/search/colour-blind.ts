// Scores Paper ramps for normal vision and for simulated deuteranopia and
// protanopia (Machado, Oliveira and Fernandes 2009, severity 1, on linear
// sRGB): the weakest pair in the room and on a laptop (PLAN.md, 2026-11-20).
// Also finds the best grey-to-black ramp: four greys, the lightest at 1.3:1
// against the paper in the room, in even steps of room L* to the darkest.
// The room model is a copy of deck/scripts/colours.ts.
// Usage: node search/colour-blind.ts
const ROOM = 0.3
const LAPTOP = 0
const PAPER = '#faf7f0'

type Matrix = readonly (readonly number[])[]
const VISIONS: readonly { readonly name: string; readonly matrix: Matrix }[] = [
  { name: 'normal', matrix: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  { name: 'deutan', matrix: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]] },
  { name: 'protan', matrix: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]] },
]
/** The ramps of PLAN.md's 2026-11-20 entry, lightest first. The grey ramp is added below. */
const RAMPS: readonly { readonly name: string; readonly hexes: readonly string[] }[] = [
  { name: 'saffron, applied', hexes: ['#c7ccd7', '#ffba41', '#c88127', '#774300'] },
  { name: 'blue, applied', hexes: ['#c7ccd7', '#95befa', '#4586e3', '#175092'] },
  { name: 'blue, hue to 285', hexes: ['#cacfda', '#a6b9ff', '#0b83e5', '#005192'] },
  { name: 'green, chroma 80', hexes: ['#cacfda', '#2ce97f', '#3faa59', '#245b20'] },
  { name: 'green, chroma 60', hexes: ['#cacfda', '#84e186', '#5ba14b', '#345916'] },
  { name: 'green, chroma 50', hexes: ['#cacfda', '#94de8e', '#8aa978', '#3a5912'] },
]

const linearOf = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
const rgbOf = (hex: string) => [0, 1, 2].map((index) => linearOf(parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255))
const luminanceOf = (rgb: readonly number[]) => 0.2126 * (rgb[0] ?? 0) + 0.7152 * (rgb[1] ?? 0) + 0.0722 * (rgb[2] ?? 0)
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
const weakest = (hexes: readonly string[], matrix: Matrix, flare: number) => {
  const labs = hexes.map((hex) => labOf(simulate(rgbOf(hex), matrix), flare))
  return Math.min(...labs.flatMap((one, index) => labs.slice(index + 1).map((other) => separation(one, other))))
}

/** Room L* of a luminance, and the luminance of a room L*. */
const roomLightness = (luminance: number) => 116 * Math.cbrt((luminance + ROOM) / (1 + ROOM)) - 16
const luminanceOfRoom = (lightness: number) => ((lightness + 16) / 116) ** 3 * (1 + ROOM) - ROOM
const greyHex = (luminance: number) => {
  const channel = Math.round(255 * (luminance <= 0.0031308 ? 12.92 * luminance : 1.055 * luminance ** (1 / 2.4) - 0.055))
  return `#${channel.toString(16).padStart(2, '0').repeat(3)}`
}
/** Four greys from the lightest at 1.3:1 against the paper in the room to `darkest`, in even steps of room L*. */
const greyRamp = (darkest: string) => {
  const lightest = (luminanceOf(rgbOf(PAPER)) + 0.05 + ROOM) / 1.3 - 0.05 - ROOM
  const [top, bottom] = [roomLightness(lightest), roomLightness(luminanceOf(rgbOf(darkest)))]
  return [0, 1, 2, 3].map((step) => greyHex(luminanceOfRoom(top + ((bottom - top) * step) / 3)))
}

const ramps = [...RAMPS, ...['#000000', '#333333'].map((darkest) => ({ name: `grey to ${darkest}`, hexes: greyRamp(darkest) }))]
console.log(`weakest pair (1 = at a glance); columns: ${VISIONS.map((vision) => vision.name).join(', ')}`)
for (const ramp of ramps) {
  const row = (flare: number) => VISIONS.map((vision) => weakest(ramp.hexes, vision.matrix, flare).toFixed(2)).join(' ')
  console.log(`${ramp.name} (${ramp.hexes.join(', ')}): room ${row(ROOM)}; laptop ${row(LAPTOP)}`)
}
