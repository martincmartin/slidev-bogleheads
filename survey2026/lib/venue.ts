// The room-light model of docs/venue.md: room light adds a flare F (in units of
// the projector's white) to each colour, in linear light. The floors that a
// colour must hold at the design flare. lib/venue.test.ts applies them to the
// theme's colours (../theme/palette.css).

/**
 * The room light that the deck is designed for: a choice within the venue's
 * measured range (~/Develop/slidev/calibration/docs/results.md; docs/venue.md).
 */
export const DESIGN_FLARE = 0.3

/**
 * What a colour does, which sets its floor. Each floor is the WCAG floor, but
 * never more than a share of the best contrast that the room allows.
 */
export interface Role {
  readonly name: string
  /** The WCAG floor, with no room light. */
  readonly wcagFloor: number
  /**
   * The share of the room's best contrast (black on white) that the colour must
   * reach.
   */
  readonly ceilingShare: number
}

export const TEXT: Role = { name: 'text', wcagFloor: 4.5, ceilingShare: 0.9 }
/** A mark that carries data: a wedge, a bar, a dot, a ruler. */
export const MARK: Role = { name: 'mark', wcagFloor: 3, ceilingShare: 0.75 }

/**
 * The least contrast of each level of an ordered scale (a pie, a dot plot),
 * and of the data colour (bars), against the background, at the design flare:
 * the theme's rule, so that the faintest level stays visible
 * (tasks/2026-11-20-theme/PLAN.md). Not a floor of docs/venue.md: small marks
 * are still to be measured in the venue.
 */
export const LEVEL_FLOOR = 1.3

/** WCAG relative luminance of a colour written as #rrggbb. */
export function relativeLuminance(hex: string): number {
  const [red, green, blue] = linearRgb(hex)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** WCAG contrast of two colours, with room light `flare` added to each. */
export function roomContrast(
  first: string,
  second: string,
  flare: number,
): number {
  const [high, low] = [
    relativeLuminance(first),
    relativeLuminance(second),
  ].sort((a, b) => b - a)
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

function linearRgb(hex: string): readonly [number, number, number] {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex)
  if (match === null) {
    throw new TypeError(`color must be #rrggbb, not ${hex}`)
  }
  const channel = (pair: string | undefined) => {
    const value = parseInt(pair ?? '', 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return [channel(match[1]), channel(match[2]), channel(match[3])]
}
