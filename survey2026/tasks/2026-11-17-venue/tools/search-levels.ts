// Searches for four level colours for the measured venue (2026-11-18).
//
// A colour qualifies when its relative luminance is at most LUMINANCE_MAX
// (a data mark, and white text on it, hold the venue's floors at the design
// flare) and the dataviz validator puts it in its light-mode lightness band.
// A set qualifies when the validator passes it with every pair checked
// (--pairs all) and no warning. The score of a set is its smallest CIE76
// difference between two colours in the room: flare F added in linear light,
// Lab taken against the room's white (1 + F). Prints the best sets.
//
// Usage: node search-levels.ts [flare]. validate_palette.js is a copy of the
// dataviz skill's validator, from the day of the task.
import { validate } from "./validate_palette.js";

const flare = Number(process.argv[2] ?? "0.3");
const LUMINANCE_MAX = 0.1;
const SURFACE = "#ffffff";

const linear = (code: number): number => {
  const value = code / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

interface Candidate {
  readonly hex: string;
  readonly lab: readonly [number, number, number];
}

function roomLab(rgb: readonly number[]): [number, number, number] {
  const [red = 0, green = 0, blue = 0] = rgb.map((channel) => channel + flare);
  const scale = 1 + flare;
  const x = (0.4124 * red + 0.3576 * green + 0.1805 * blue) / scale / 0.95047;
  const y = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / scale;
  const z = (0.0193 * red + 0.1192 * green + 0.9505 * blue) / scale / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

const candidates: Candidate[] = [];
for (let red = 0; red < 256; red += 8) {
  for (let green = 0; green < 256; green += 8) {
    for (let blue = 0; blue < 256; blue += 8) {
      const rgb = [linear(red), linear(green), linear(blue)];
      const luminance = 0.2126 * (rgb[0] ?? 0) + 0.7152 * (rgb[1] ?? 0) + 0.0722 * (rgb[2] ?? 0);
      if (luminance > LUMINANCE_MAX || luminance < 0.06) continue;
      const hex = `#${[red, green, blue].map((code) => code.toString(16).padStart(2, "0")).join("")}`;
      // One-colour checks: the lightness band and the chroma floor.
      const [band, chroma] = validate([hex], { mode: "light", surface: SURFACE }).report;
      if (band?.[1] === true && chroma?.[1] === true) candidates.push({ hex, lab: roomLab(rgb) });
    }
  }
}

const distance = (first: Candidate, second: Candidate) => Math.hypot(...first.lab.map((value, index) => value - (second.lab[index] ?? 0)));
const score = (set: readonly Candidate[]) => {
  let smallest = Infinity;
  for (let i = 0; i < set.length; i++) for (let j = i + 1; j < set.length; j++) smallest = Math.min(smallest, distance(set[i] as Candidate, set[j] as Candidate));
  return smallest;
};
const passes = (set: readonly Candidate[]) => {
  const result = validate(
    set.map((candidate) => candidate.hex),
    { mode: "light", surface: SURFACE, pairs: "all" },
  );
  return result.report.every(([, state]) => state === true || state === "pass");
};

const best = new Map<string, number>();
let seed = 1;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
for (let trial = 0; trial < 500; trial++) {
  const set = Array.from({ length: 4 }, () => candidates[Math.floor(random() * candidates.length)] as Candidate);
  // Hill-climb each slot.
  for (let round = 0; round < 3; round++) {
    for (let index = 0; index < 4; index++) {
      let current = score(set);
      for (const option of candidates) {
        const trialSet = set.slice();
        trialSet[index] = option;
        const value = score(trialSet);
        if (value > current) {
          set[index] = option;
          current = value;
        }
      }
    }
  }
  if (!passes(set)) continue;
  const key = set.map((candidate) => candidate.hex).sort().join(",");
  best.set(key, score(set));
}
console.log(`${String(candidates.length)} candidates; flare ${String(flare)}`);
for (const [key, value] of [...best.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)) {
  console.log(`${value.toFixed(1)}  ${key}`);
}
