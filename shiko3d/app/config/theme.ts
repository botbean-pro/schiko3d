/**
 * Shape settings used by every squircle on the site. Colors and fonts live in
 * app/app.css (the :root block) so CSS can use them directly.
 */

/** Corner sizes in px. Bigger number = rounder. `pill` turns into a full capsule. */
export const radii = {
  xs: 12,
  sm: 18,
  md: 26,
  lg: 36,
  xl: 52,
  pill: 9999,
} as const;

export const curve = {
  /**
   * Superellipse exponent for every corner on the site.
   * 4 = G3 smooth corners (default). 5 or 6 = even softer, boxier corners.
   * 2 = ordinary circular corners, like CSS border-radius.
   */
  exponent: 4,
};
