// The room-light model of docs/venue.md: room light adds a flare F (in units of
// the projector's white) to each colour, in linear light. The floors that a
// colour must hold at the design flare, and the colour difference of two
// colours in the room. lib/venue.test.ts applies them to styles/index.css.

/** The room light that the deck is designed for, measured at the venue (docs/venue.md). */
export const DESIGN_FLARE = 0.3

/**
 * What a colour does, which sets its floor. Each floor is the WCAG floor, but
 * never more than a share of the best contrast that the room allows.
 */
export interface Role {
  readonly name: string
  /** The WCAG floor, with no room light. */
  readonly wcagFloor: number
  /** The share of the room's best contrast (black on white) that the colour must reach. */
  readonly ceilingShare: number
}

export const TEXT: Role = { name: 'text', wcagFloor: 4.5, ceilingShare: 0.9 }
/** Text of 24 px or more, or bold text of 18.7 px or more. */
export const LARGE_TEXT: Role = { name: 'large text', wcagFloor: 3, ceilingShare: 0.9 }
/** A mark that carries data: a wedge, a bar, a dot, a ruler. */
export const MARK: Role = { name: 'mark', wcagFloor: 3, ceilingShare: 0.75 }

/**
 * The smallest colour difference (CIE76, in the room) between two colours of
 * small marks that a viewer must tell apart at a glance. Provisional: two
 * level colours 27 apart did not separate at a glance on a laptop. The
 * calibration deck's dots slide gives a measured value (docs/venue.md).
 */
export const SMALL_MARK_DELTA_E = 30

/** WCAG relative luminance of a colour written as #rrggbb. */
export function relativeLuminance(hex: string): number {
  const [red, green, blue] = linearRgb(hex)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** WCAG contrast of two colours, with room light `flare` added to each. */
export function roomContrast(first: string, second: string, flare: number): number {
  const [high, low] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a)
  return ((high ?? 0) + flare + 0.05) / ((low ?? 0) + flare + 0.05)
}

/** The best contrast that any design reaches at `flare`: black on white. */
export function ceiling(flare: number): number {
  return (1.05 + flare) / (0.05 + flare)
}

/** The contrast that a colour in `role` must reach at `flare`. */
export function floor(role: Role, flare: number): number {
  return Math.min(role.wcagFloor, role.ceilingShare * ceiling(flare))
}

/**
 * The CIE76 difference of two colours in the room: `flare` is added to each
 * in linear light, and CIELAB is taken against the room's white (1 + flare).
 */
export function roomDeltaE(first: string, second: string, flare: number): number {
  const [l1, a1, b1] = roomLab(first, flare)
  const [l2, a2, b2] = roomLab(second, flare)
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2)
}

function roomLab(hex: string, flare: number): readonly [number, number, number] {
  const lit = (channel: number) => (channel + flare) / (1 + flare)
  const [linearRed, linearGreen, linearBlue] = linearRgb(hex)
  const red = lit(linearRed)
  const green = lit(linearGreen)
  const blue = lit(linearBlue)
  const x = (0.4124 * red + 0.3576 * green + 0.1805 * blue) / 0.95047
  const y = 0.2126 * red + 0.7152 * green + 0.0722 * blue
  const z = (0.0193 * red + 0.1192 * green + 0.9505 * blue) / 1.08883
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
}

function linearRgb(hex: string): readonly [number, number, number] {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex)
  if (match === null) {
    throw new TypeError(`colour must be #rrggbb, not ${hex}`)
  }
  const channel = (pair: string | undefined) => {
    const value = parseInt(pair ?? '', 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return [channel(match[1]), channel(match[2]), channel(match[3])]
}
