// Navy ink on Paper (PLAN.md, 2026-11-20): for each hue, the navy with the most
// chroma that holds the text floor (3.47:1 at F 0.3), and how far it looks from
// the old ink #161616 on a laptop (F 0), in a dimmer room (F 0.15) and in the
// measured one (F 0.3). The colour model is a copy of accent-sweep.ts.
// Usage: node search/navy-ink.ts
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

// Navy ink: for each hue, the most chroma at which text still holds the text floor (3.47:1 at F 0.3).
const TEXT_FLOOR = 3.47
const contrastAt = (hex: string, flare: number) => {
  const [paper, text] = [luminanceOf(rgbOf(PAPER)), luminanceOf(rgbOf(hex))]
  return (paper + 0.05 + flare) / (text + 0.05 + flare)
}
const chromaIn = (hex: string, flare: number) => { const [, a, b] = labOf(rgbOf(hex), flare); return Math.hypot(a, b) }
const deltaE = (one: string, other: string, flare: number) => {
  const [x, y] = [labOf(rgbOf(one), flare), labOf(rgbOf(other), flare)]
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}
const report = (label: string, hex: string) => {
  const lch = lchOf(hex)
  console.log(
    `${label.padEnd(22)} ${hex}  L*${lch.lightness.toFixed(0).padStart(3)} hue ${lch.hue.toFixed(0).padStart(3)}` +
      `  contrast F0.3 ${contrastAt(hex, 0.3).toFixed(2)} F0.15 ${contrastAt(hex, 0.15).toFixed(2)}` +
      `  chroma laptop ${chromaIn(hex, 0).toFixed(0).padStart(2)} F0.15 ${chromaIn(hex, 0.15).toFixed(0).padStart(2)} F0.3 ${chromaIn(hex, 0.3).toFixed(0).padStart(2)}` +
      `  ΔE from ink: laptop ${deltaE(hex, INK, 0).toFixed(0).padStart(2)} F0.15 ${deltaE(hex, INK, 0.15).toFixed(0).padStart(2)} F0.3 ${deltaE(hex, INK, 0.3).toFixed(0).padStart(2)}`,
  )
}
report('ink now', INK)
report('pure black', '#000000')
for (const hue of [250, 260, 270, 280, 290, 300]) {
  let best: string | undefined
  for (let lightness = 1; lightness <= 30; lightness += 0.25)
    for (let chroma = 0; chroma <= 80; chroma += 0.5) {
      const linear = linearFromLch(lightness, chroma, hue)
      if (!linear) continue
      const hex = hexOf(linear)
      if (contrastAt(hex, 0.3) < TEXT_FLOOR) continue
      if (!best || chromaIn(hex, 0) > chromaIn(best, 0)) best = hex
    }
  if (best) report(`most navy, hue ${hue}`, best)
}
for (const [label, hex] of [['navy #14244a', '#14244a'], ['navy #1b2a4a', '#1b2a4a'], ['navy #0f1c33', '#0f1c33'], ['midnight #101b30', '#101b30']] as const) report(label, hex)
for (const hex of ['#122040', '#111f3c']) report('candidate', hex)
