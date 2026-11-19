// Prints the room numbers of each scheme's colours, at the measured venue's
// flare. A copy of the survey deck's room model (lib/venue.ts, 2026-11-18),
// with the two-threshold rule for small marks (its venue task, "The dots
// calibration"). Usage: node scripts/colours.ts
const FLARE = 0.3
const ceiling = (1.05 + FLARE) / (0.05 + FLARE)
const FLOORS = { text: Math.min(4.5, 0.9 * ceiling), large: Math.min(3, 0.9 * ceiling), mark: Math.min(3, 0.75 * ceiling) }
/**
 * #86b6ef on white in the room: a dot that the user saw clearly there. A data
 * point, not a threshold: a dot at this contrast or more is known to be
 * visible; below it, visibility is not known.
 */
const SEEN_DOT = 1.69

const linear = (hex: string, index: number) => {
  const value = parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}
const luminance = (hex: string) => 0.2126 * linear(hex, 0) + 0.7152 * linear(hex, 1) + 0.0722 * linear(hex, 2)
const contrast = (a: string, b: string) => {
  const [high = 0, low = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05 + FLARE) / (low + 0.05 + FLARE)
}
const lab = (hex: string): [number, number, number] => {
  const [r = 0, g = 0, b = 0] = [0, 1, 2].map((index) => (linear(hex, index) + FLARE) / (1 + FLARE))
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047)
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b)
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}
const deltaE = (a: string, b: string) => Math.hypot(...lab(a).map((value, index) => value - (lab(b)[index] ?? 0)))
/** Small-mark separation: 1 is the threshold (lightness 30, hue 45). */
const separation = (a: string, b: string) => {
  const [l1, a1, b1] = lab(a)
  const [l2, a2, b2] = lab(b)
  return Math.hypot((l1 - l2) / 30, Math.hypot(a1 - a2, b1 - b2) / 45)
}

interface Scheme {
  readonly name: string
  /** The lightest part of the background, where text has the least contrast. */
  readonly background: string
  readonly text: string
  /** Colours for accent text, checked as large and as body text. */
  readonly accentText: readonly string[]
  /** The pie's colours, also the dot plot's: least to most advanced. */
  readonly ramp: readonly string[]
}
const SCHEMES: readonly Scheme[] = [
  { name: 'Paper', background: '#faf7f0', text: '#161616', accentText: ['#bd7300'], ramp: ['#c7ccd7', '#ffba41', '#c88127', '#774300'] },
  { name: 'Paper & Blue', background: '#faf7f0', text: '#161616', accentText: ['#0964d2'], ramp: ['#c7ccd7', '#95befa', '#4586e3', '#175092'] },
  { name: 'Navy', background: '#14244a', text: '#ffffff', accentText: ['#ffe08a'], ramp: ['#666666', '#a6721a', '#d6aa4b', '#fee17f'] },
]

const verdict = (value: number, floor: number) => `${value.toFixed(2)} (${value >= floor ? 'pass' : 'FAIL'} ${floor.toFixed(2)})`
console.log(`F ${String(FLARE)}: ceiling ${ceiling.toFixed(2)}`)
for (const scheme of SCHEMES) {
  console.log(`\n${scheme.name}`)
  console.log(`  text ${scheme.text} on ${scheme.background}: ${verdict(contrast(scheme.text, scheme.background), FLOORS.text)}`)
  for (const accent of scheme.accentText) {
    const value = contrast(accent, scheme.background)
    const apart = separation(accent, scheme.text).toFixed(2)
    console.log(`  accent text ${accent}: large ${verdict(value, FLOORS.large)}, body ${verdict(value, FLOORS.text)}, vs text ${apart}`)
  }
  for (const colour of scheme.ramp) {
    const value = contrast(colour, scheme.background)
    const known = value >= SEEN_DOT ? 'known visible' : 'below the seen dot: not known'
    console.log(`  ramp ${colour} as a dot: ${value.toFixed(2)} (${known}, seen dot ${SEEN_DOT.toFixed(2)})`)
  }
  const steps = scheme.ramp.slice(1).map((colour, index) => deltaE(scheme.ramp[index] ?? colour, colour).toFixed(1))
  console.log(`  pie: steps in the room (dE76): ${steps.join(', ')}`)
  const pairs = scheme.ramp.flatMap((first, index) =>
    scheme.ramp.slice(index + 1).map((second) => `${first}/${second} ${separation(first, second).toFixed(2)}`),
  )
  console.log(`  dot plot: separation of each pair (1 = at a glance): ${pairs.join(', ')}`)
}
