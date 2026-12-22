/** One thing floating in the background. `T` is whatever you attach as `data` (usually a Product). */
export type FloatingItem<T = unknown> = {
  /** Must be unique among the floating items. */
  id: string;
  /** Read out by screen readers, and shown on the tile when there's no image. */
  label: string;
  image?: string;
  /** Width in px on desktop. Default 120. */
  size?: number;
  /** Height divided by width. Default 1. */
  aspect?: number;
  /** "tile" = image on a rounded card, "cutout" = image only, "circle" = round card. */
  shape?: "tile" | "cutout" | "circle";
  /** "dark" = dark blue tile with white text. */
  tone?: "light" | "dark";
  /** Also show it on phones, where there's room for fewer. Default true. */
  onPhones?: boolean;
  /** Anything you want back when the item is inspected. */
  data?: T;
};
