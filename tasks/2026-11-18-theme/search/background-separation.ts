// Prints each ramp level's separation from its own background in the room,
// split into its lightness and colour parts, for the saffron and blue ramps
// on Paper and Navy (PLAN.md, 2026-11-19). Usage: node search/background-separation.ts
const FLARE = 0.3
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const lab = (hex: string, flare: number) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => (lin(parseInt(hex.slice(i, i + 2), 16) / 255) + flare) / (1 + flare))
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}
const lch = (l: number[]) => `L*${l[0]!.toFixed(0)} C${Math.hypot(l[1]!, l[2]!).toFixed(0)} h${((Math.atan2(l[2]!, l[1]!) * 180) / Math.PI + 360).toFixed(0) % 360}`
const sets = {
  'saffron on paper': ['#faf7f0', '#c7ccd7', '#ffba41', '#c88127', '#774300'],
  'blue on paper': ['#faf7f0', '#c7ccd7', '#95befa', '#4586e3', '#175092'],
  'saffron on navy': ['#14244a', '#666666', '#a6721a', '#d6aa4b', '#fee17f'],
  'blue on navy': ['#14244a', '#666666', '#0a6da7', '#0d96f0', '#a4c1ff'],
}
for (const [name, [bg, ...ramp]] of Object.entries(sets)) {
  const b = lab(bg!, FLARE)
  console.log(`${name}: background in room ${lch(b)} (on a laptop ${lch(lab(bg!, 0))})`)
  for (const c of ramp) {
    const d = lab(c, FLARE)
    const light = Math.abs(d[0]! - b[0]!) / 30, colour = Math.hypot(d[1]! - b[1]!, d[2]! - b[2]!) / 45
    console.log(`  ${c} ${lch(d)}: lightness part ${light.toFixed(2)}, colour part ${colour.toFixed(2)}, total ${Math.hypot(light, colour).toFixed(2)}`)
  }
}
