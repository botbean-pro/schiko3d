import type { Product, Variant } from "~/data/products";

/** What the customer has picked: option id -> choice id. */
export type Selection = Record<string, string>;

/** Every option on its first choice, with `preset` applied on top. */
export function defaultSelection(product: Product, preset: Selection = {}): Selection {
  const selection: Selection = {};
  for (const option of product.options ?? []) {
    const wanted = preset[option.id];
    const valid = option.choices.some((c) => c.id === wanted);
    selection[option.id] = valid ? wanted : (option.choices[0]?.id ?? "");
  }
  return selection;
}

export type ResolvedVariant = {
  images: string[];
  /** The cover photo (first of `images`). */
  image?: string;
  price: number;
  /** Crossed-out "was" price, only when it's higher than `price`. */
  compareAt?: number;
  soldOut: boolean;
};

/**
 * The photos, price and stock for a selection. Looks for the exact
 * combination first ("hp-text/red"), then each picked choice on its own
 * ("hp-text", then "red"), then falls back to the product itself.
 */
export function resolveVariant(product: Product, selection: Selection = defaultSelection(product)): ResolvedVariant {
  const picked = (product.options ?? []).map((o) => selection[o.id]).filter(Boolean);
  const variants = product.variants ?? {};
  const matches = [variants[picked.join("/")], ...picked.map((id) => variants[id])].filter(
    (v): v is Variant => Boolean(v),
  );
  const first = <K extends keyof Variant>(key: K) => matches.find((v) => v[key] !== undefined)?.[key];
  // Photos: the first match that actually has some (an empty list means "not taken yet").
  const images = matches.find((v) => v.images && v.images.length > 0)?.images ?? product.images ?? [];
  const price = first("price") ?? product.price;
  const compareAt = first("compareAt") ?? product.compareAt;
  return {
    images,
    image: images[0],
    price,
    compareAt: compareAt !== undefined && compareAt > price ? compareAt : undefined,
    soldOut: first("soldOut") ?? product.soldOut ?? false,
  };
}

/** Lowest and highest price across the product and its variants. */
export function priceRange(product: Product) {
  const prices = [product.price, ...Object.values(product.variants ?? {}).map((v) => v.price ?? product.price)];
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

/** "Sword" or "Platform 9¾, Gold": the picked choice names, for labels. */
export function describeSelection(product: Product, selection: Selection) {
  return (product.options ?? [])
    .map((o) => o.choices.find((c) => c.id === selection[o.id])?.name)
    .filter(Boolean)
    .join(", ");
}

/** Turns a variants key like "hp-text/red" back into a full selection. */
function selectionFor(product: Product, key: string): Selection {
  const preset: Selection = {};
  for (const choiceId of key.split("/")) {
    const option = product.options?.find((o) => o.choices.some((c) => c.id === choiceId));
    if (option) preset[option.id] = choiceId;
  }
  return defaultSelection(product, preset);
}

/**
 * The hero's photos: only the dedicated `floatImage`s (cut-outs), never the
 * shop photos. Each comes with the selection it shows, so opening it from the
 * hero starts on that variant. Empty = the hero shows name tiles.
 */
export function heroPhotos(product: Product): Array<{ image: string; selection: Selection }> {
  const list: Array<{ image: string; selection: Selection }> = [];
  if (product.floatImage) list.push({ image: product.floatImage, selection: {} });
  for (const [key, variant] of Object.entries(product.variants ?? {})) {
    if (variant.floatImage) list.push({ image: variant.floatImage, selection: selectionFor(product, key) });
  }
  return list;
}

/**
 * The cover photo of each variant, with the selection that shows it. The shop
 * card cycles through these so every variant gets a turn.
 */
export function productPhotos(product: Product): Array<{ image: string; selection: Selection }> {
  const list: Array<{ image: string; selection: Selection }> = [];
  const seen = new Set<string>();
  const add = (image: string | undefined, selection: Selection) => {
    if (!image || seen.has(image)) return;
    seen.add(image);
    list.push({ image, selection });
  };

  for (const [key, variant] of Object.entries(product.variants ?? {})) {
    add(variant.images?.[0], selectionFor(product, key));
  }
  add(product.images?.[0], {});
  return list;
}
