/**
 * G3-continuous rounded rectangles ("squircles").
 *
 * CSS `border-radius` glues a quarter circle onto a straight edge, so the
 * curvature jumps from 0 to 1/r at the seam. That is only G1 continuity, and
 * it is why rounded boxes can look slightly "pinched" where the corner starts.
 *
 * Here every corner is a superellipse |x|^n + |y|^n = 1. With n >= 4 both the
 * curvature and its rate of change are zero where the corner meets the
 * straight edge, so the outline is G3 continuous: the corner eases in instead
 * of snapping in.
 */

export type SquircleOptions = {
  width: number;
  height: number;
  /** How far the curve reaches along each edge, in px. Clamped to half the shortest side. */
  radius: number;
  /** Superellipse exponent: 4 is G3 (default), 5+ is smoother still, 2 is a plain circle (G1). */
  exponent?: number;
  /** Shrinks the shape inward by this many px on every side. */
  inset?: number;
};

const round = (v: number) => Math.round(v * 100) / 100;
const signedPow = (v: number, p: number) => Math.sign(v) * Math.abs(v) ** p;

export function squirclePath({
  width,
  height,
  radius,
  exponent = 4,
  inset = 0,
}: SquircleOptions): string {
  const w = Math.max(0, width - inset * 2);
  const h = Math.max(0, height - inset * 2);
  if (w === 0 || h === 0) return "";

  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const x0 = inset;
  const y0 = inset;
  if (r === 0) return `M${x0},${y0}H${x0 + w}V${y0 + h}H${x0}Z`;

  const p = 2 / exponent;
  const steps = Math.round(Math.min(48, Math.max(14, r / 1.5)));

  // Corner centres, clockwise from top-right. Each corner sweeps a quarter turn.
  const centres: Array<[number, number]> = [
    [x0 + w - r, y0 + r],
    [x0 + w - r, y0 + h - r],
    [x0 + r, y0 + h - r],
    [x0 + r, y0 + r],
  ];

  let d = "";
  centres.forEach(([cx, cy], corner) => {
    const start = -Math.PI / 2 + (corner * Math.PI) / 2;
    for (let i = 0; i <= steps; i++) {
      const theta = start + (i / steps) * (Math.PI / 2);
      const x = cx + r * signedPow(Math.cos(theta), p);
      const y = cy + r * signedPow(Math.sin(theta), p);
      d += `${d ? "L" : "M"}${round(x)},${round(y)}`;
    }
  });
  return `${d}Z`;
}
