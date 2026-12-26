import { photos } from "./photos";

/**
 * Everything for sale, and the shop sections they're grouped into.
 *
 * Photos live in app/assets/products/<folder>/ and are found by file name (see
 * the README there, and photos.ts). Until a photo exists, the site shows a
 * striped placeholder.
 *
 * PRICES MARKED "placeholder" ARE NOT REAL YET. Set the real ones before selling.
 */

export type CategoryId = string;

export type Category = {
  id: CategoryId;
  title: string;
  blurb?: string;
  /** Shown when the section has no products yet. */
  emptyText?: string;
};

export type FloatingOptions = {
  /** Width in px on desktop (phones scale it down). Default 120. */
  size?: number;
  /** Height divided by width. Default 1 (square). */
  aspect?: number;
  /** "tile" = photo on a rounded card, "cutout" = just the transparent PNG, "circle" = round card. */
  shape?: "tile" | "cutout" | "circle";
};

/** One thing a customer can pick, like "Red" or "Sword". */
export type OptionChoice = {
  /** Must be unique within the product (across all its options). Used in `variants` keys. */
  id: string;
  name: string;
  /** For colors: the swatch shown in the picker, e.g. "#b3122e". */
  swatch?: string;
};

/** A set of choices, like Color or Style. The first choice is picked by default. */
export type ProductOption = {
  id: string;
  label: string;
  /**
   * "color" shows round swatches, "style" shows text pills, "box" shows a grid
   * of photo boxes (each with its cover photo).
   */
  kind: "color" | "style" | "box";
  choices: OptionChoice[];
};

/** Photos / price / stock for one choice or one combination of choices. */
export type Variant = {
  /** Photos, first one is the cover. Usually `photos("folder", "name")`. */
  images?: string[];
  /** Price for this choice, if it's not the product's price (like a 3-pack). */
  price?: number;
  /** A higher "was" price, shown crossed out next to `price`. Only use a real one. */
  compareAt?: number;
  /** Photo for the floating hero, ideally a transparent cut-out PNG. Shop photos are never used there. */
  floatImage?: string;
  soldOut?: boolean;
};

export type Product = {
  id: string;
  name: string;
  category: CategoryId;
  /** Price, or the starting price if variants cost different amounts. */
  price: number;
  /** A higher "was" price, shown crossed out next to `price`. Only use a real one. */
  compareAt?: number;
  /** Photos, first one is the cover. Used when no variant has photos. */
  images?: string[];
  /**
   * Photo for the floating hero, ideally a transparent cut-out PNG. Shop photos
   * are never used there: without one, the hero shows a name tile.
   */
  floatImage?: string;
  /** One line, shown on the card. */
  blurb?: string;
  /** Longer text, shown in the details popup. Falls back to the blurb. */
  description?: string;
  /** Rows in the details popup, like Size or Material. */
  details?: Array<{ label: string; value: string }>;
  soldOut?: boolean;
  /** Things the customer picks in the details popup, like Color or Style. */
  options?: ProductOption[];
  /**
   * Per-choice photos, prices and stock. Keys are a choice id ("sword"), or
   * several joined with "/" in option order for an exact combination ("hp-text/red").
   * An exact combination wins over a single choice, which wins over the product's own fields.
   */
  variants?: Record<string, Variant>;
  /** Float this product in the hero. `true` uses the defaults, or pass options. */
  floating?: boolean | FloatingOptions;
};

export const categories: Category[] = [
  {
    id: "keychains",
    title: "Keychains",
    blurb: "Small enough to clip onto anything.",
  },
  {
    id: "pen-stands",
    title: "Pen stands",
    blurb: "Somewhere for your pens to live.",
  },
  {
    // A section with no products shows as a "coming soon" tile at the end of the shop.
    id: "more",
    title: "More soon",
    emptyText: "More prints are on the way.",
  },
];

export const products: Product[] = [
  {
    id: "minecraft-keychain",
    name: "Minecraft keychain",
    category: "keychains",
    price: 60,
    blurb: "Pixel tools for your keys. Get one, or a 3-pack.",
    options: [
      {
        id: "pick",
        label: "Choose",
        kind: "box",
        choices: [
          { id: "sword", name: "Sword" },
          { id: "pickaxe", name: "Pickaxe" },
          { id: "axe", name: "Axe" },
          { id: "sword-3pack", name: "Sword 3-pack" },
          { id: "pickaxe-3pack", name: "Pickaxe 3-pack" },
          { id: "axe-3pack", name: "Axe 3-pack" },
        ],
      },
    ],
    variants: {
      // `-cutout` photos are transparent PNGs for the floating hero (sword-cutout.png etc.).
      sword: { images: photos("minecraft-keychains", "sword"), floatImage: photos("minecraft-keychains", "sword-cutout")[0] },
      pickaxe: { images: photos("minecraft-keychains", "pickaxe"), floatImage: photos("minecraft-keychains", "pickaxe-cutout")[0] },
      axe: { images: photos("minecraft-keychains", "axe"), floatImage: photos("minecraft-keychains", "axe-cutout")[0] },
      // A 3-pack costs less than 3 singles (3 × ₹60 = ₹180), so ₹180 is shown crossed out.
      "sword-3pack": { images: photos("minecraft-keychains", "sword-3pack"), price: 150, compareAt: 180 },
      "pickaxe-3pack": { images: photos("minecraft-keychains", "pickaxe-3pack"), price: 150, compareAt: 180 },
      "axe-3pack": { images: photos("minecraft-keychains", "axe-3pack"), price: 150, compareAt: 180 },
    },
    floating: { size: 92, aspect: 2.2, shape: "cutout" },
  },
  {
    id: "harry-potter-keychain",
    name: "Harry Potter keychain",
    category: "keychains",
    price: 7, // placeholder
    blurb: "The Harry Potter logo or Platform 9¾, in two colors.",
    options: [
      {
        id: "design",
        label: "Design",
        kind: "style",
        choices: [
          { id: "hp-text", name: "Harry Potter" },
          { id: "platform", name: "Platform 9¾" },
        ],
      },
      {
        // TODO: put in the real two colors (name + swatch hex).
        id: "color",
        label: "Color",
        kind: "color",
        choices: [
          { id: "red", name: "Red", swatch: "#a3162b" },
          { id: "gold", name: "Gold", swatch: "#d9a521" },
        ],
      },
    ],
    variants: {
      "hp-text": { images: photos("harry-potter-keychain", "hp-text") },
      platform: { images: photos("harry-potter-keychain", "platform") },
      // Got photos of each color too? Add combos, e.g.
      // "hp-text/gold": { images: photos("harry-potter-keychain", "hp-text-gold") },
    },
    floating: { size: 120, aspect: 1 },
  },
  {
    id: "hogwarts-pen-stand",
    name: "Hogwarts pen stand",
    category: "pen-stands",
    price: 400,
    blurb: "A castle for your pens.",
    options: [
      {
        // Numakers PLA Matte colors. Swatches are matched to photos of their prints.
        id: "color",
        label: "Color",
        kind: "color",
        choices: [
          { id: "ice-blue", name: "Ice Blue", swatch: "#7ac3be" },
          { id: "black", name: "Black", swatch: "#2e3131" },
          { id: "white", name: "White", swatch: "#e9e3da" },
          { id: "navy-blue", name: "Navy Blue", swatch: "#233c54" },
          { id: "mint-green", name: "Mint Green", swatch: "#c9dcab" },
          { id: "olive-green", name: "Olive Green", swatch: "#999c64" },
        ],
      },
    ],
    variants: {
      // The colors with a `floatImage` are the ones that float in the hero.
      "ice-blue": { images: photos("hogwarts-pen-stand", "main"), floatImage: photos("hogwarts-pen-stand", "main-cutout")[0] },
      "navy-blue": { images: photos("hogwarts-pen-stand", "navy-blue"), floatImage: photos("hogwarts-pen-stand", "navy-blue-cutout")[0] },
      "olive-green": { images: photos("hogwarts-pen-stand", "olive-green"), floatImage: photos("hogwarts-pen-stand", "olive-green-cutout")[0] },
      black: { images: photos("hogwarts-pen-stand", "black") },
      white: { images: photos("hogwarts-pen-stand", "white") },
      "mint-green": { images: photos("hogwarts-pen-stand", "mint-green") },
    },
    details: [
      { label: "Size", value: "110 × 115 × 150 mm" },
      { label: "Material", value: "PLA Matte" },
    ],
    floating: { size: 150, aspect: 1.46, shape: "cutout" },
  },
];

export function productsIn(categoryId: CategoryId) {
  return products.filter((p) => p.category === categoryId);
}
