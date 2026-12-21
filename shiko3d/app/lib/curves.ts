/**
 * Organic shapes built from sums of sine waves. Sines are smooth to every
 * order, so these outlines are G3 (and better) everywhere: no corners, no
 * sudden changes in how sharply they bend.
 */

/** Small seeded random generator, so shapes look the same on server and client. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Turns any string (like a product id) into a number you can use as a seed. */
export function hashString(value: string) {
  let h = 5381;
  for (let i = 0; i < value.length; i++) h = (h * 33) ^ value.charCodeAt(i);
  return h >>> 0;
}

const round = (v: number) => Math.round(v * 100) / 100;

export type BlobOptions = {
  /** Width and height of the square the blob fits inside. */
  size: number;
  /** Same seed, same blob. */
  seed?: number;
  /** How lumpy it is, 0 (circle) to about 0.3 (very lumpy). */
  wobble?: number;
  /** How many overlapping waves shape the outline. */
  lobes?: number;
  points?: number;
};

export function blobPath({ size, seed = 1, wobble = 0.14, lobes = 3, points = 200 }: BlobOptions) {
  const rand = seededRandom(seed);
  const waves = Array.from({ length: lobes }, (_, i) => ({
    k: i + 2,
    amp: (0.5 + rand() * 0.5) / (i + 1),
    phase: rand() * Math.PI * 2,
  }));
  const ampTotal = waves.reduce((sum, w) => sum + w.amp, 0);
  waves.forEach((w) => (w.amp = (w.amp / ampTotal) * wobble));

  const c = size / 2;
  const base = c / (1 + wobble);
  let d = "";
  for (let i = 0; i < points; i++) {
    const t = (i / points) * Math.PI * 2;
    const r = base * (1 + waves.reduce((sum, w) => sum + w.amp * Math.sin(w.k * t + w.phase), 0));
    d += `${i ? "L" : "M"}${round(c + r * Math.cos(t))},${round(c + r * Math.sin(t))}`;
  }
  return `${d}Z`;
}

export type WaveOptions = {
  /** Drawing width. The SVG stretches to fit, so this only sets the wave's proportions. */
  width?: number;
  height?: number;
  /** Distance between crests, in the same units as width. */
  wavelength?: number;
  phase?: number;
};

/** A wavy top edge with the area below it filled in. */
export function wavePath({ width = 1440, height = 80, wavelength = 520, phase = 0 }: WaveOptions = {}) {
  const mid = height / 2;
  const amp = (height / 2) * 0.72;
  let d = `M0,${height}`;
  for (let x = 0; x <= width; x += 6) {
    const a = (x / wavelength) * Math.PI * 2 + phase;
    const y = mid + amp * (0.72 * Math.sin(a) + 0.28 * Math.sin(a * 1.85 + 1.3));
    d += `L${x},${round(y)}`;
  }
  return `${d}L${width},${height}Z`;
}
