/**
 * Matches phones and tablets, where a finger is the main way to point. Some
 * Android phones claim they can hover, so a coarse pointer counts as well.
 * The "touch" rules in the CSS files spell out the same query.
 */
export const TOUCH_SCREEN = "(hover: none), (pointer: coarse)";
