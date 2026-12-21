import { useSyncExternalStore } from "react";
import { products, type Product } from "~/data/products";
import { defaultSelection, describeSelection, resolveVariant, type Selection } from "~/lib/variants";

/**
 * The cart. Kept in the browser's localStorage, so it survives refreshes and
 * stays in sync across tabs. Only ids and quantities are stored; prices and
 * photos are always read fresh from products.ts, so a price change applies to
 * carts that already exist.
 */

export type CartItem = {
  /** Product id + its picked options, so "Sword" and "Axe" are separate lines. */
  key: string;
  productId: string;
  selection: Selection;
  qty: number;
};

type CartState = { items: CartItem[]; open: boolean };

const STORAGE_KEY = "shiko3d-cart-v1";
export const MAX_QTY = 20;

const EMPTY: CartState = { items: [], open: false };
let state: CartState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

const byId = new Map(products.map((p) => [p.id, p]));

function keyFor(productId: string, selection: Selection) {
  const parts = Object.keys(selection)
    .sort()
    .map((k) => `${k}=${selection[k]}`);
  return [productId, ...parts].join("|");
}

/** Drops anything that no longer exists in products.ts and fixes bad quantities. */
function clean(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const items: CartItem[] = [];
  for (const entry of raw) {
    const product = byId.get(entry?.productId);
    if (!product) continue;
    const selection = defaultSelection(product, typeof entry.selection === "object" ? entry.selection : {});
    const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(entry.qty) || 1)));
    const key = keyFor(product.id, selection);
    const existing = items.find((i) => i.key === key);
    if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
    else items.push({ key, productId: product.id, selection, qty });
  }
  return items;
}

function read(): CartItem[] {
  try {
    return clean(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]"));
  } catch {
    return [];
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = { items: read(), open: false };
  // Another tab changed the cart.
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    state = { ...state, items: read() };
    listeners.forEach((l) => l());
  });
}

function set(next: Partial<CartState>) {
  ensureLoaded();
  state = { ...state, ...next };
  if (next.items) {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state.items.map(({ productId, selection, qty }) => ({ productId, selection, qty }))),
      );
    } catch {
      // Private mode or storage full: the cart still works until the tab closes.
    }
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  ensureLoaded();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  ensureLoaded();
  return state;
}

/** The cart's items and whether the cart panel is open. Empty on the server. */
export function useCart() {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export const cart = {
  add(product: Product, selection?: Selection, qty = 1) {
    ensureLoaded();
    const sel = defaultSelection(product, selection);
    const key = keyFor(product.id, sel);
    const existing = state.items.find((i) => i.key === key);
    const items = existing
      ? state.items.map((i) => (i.key === key ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
      : [...state.items, { key, productId: product.id, selection: sel, qty: Math.min(MAX_QTY, qty) }];
    set({ items });
  },
  setQty(key: string, qty: number) {
    ensureLoaded();
    if (qty <= 0) return cart.remove(key);
    set({ items: state.items.map((i) => (i.key === key ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)) });
  },
  remove(key: string) {
    ensureLoaded();
    set({ items: state.items.filter((i) => i.key !== key) });
  },
  clear() {
    set({ items: [] });
  },
  open() {
    set({ open: true });
  },
  close() {
    set({ open: false });
  },
};

/** A cart line with everything needed to show it. */
export type CartLine = CartItem & {
  product: Product;
  /** "Sword 3-pack", "Platform 9¾, Gold"... */
  variantLabel: string;
  image?: string;
  unitPrice: number;
  lineTotal: number;
  soldOut: boolean;
};

export function cartLines(items: CartItem[]): CartLine[] {
  return items.flatMap((item) => {
    const product = byId.get(item.productId);
    if (!product) return [];
    const v = resolveVariant(product, item.selection);
    return [
      {
        ...item,
        product,
        variantLabel: describeSelection(product, item.selection),
        image: v.image,
        unitPrice: v.price,
        lineTotal: v.price * item.qty,
        soldOut: v.soldOut,
      },
    ];
  });
}

export function cartCount(items: CartItem[]) {
  return items.reduce((n, i) => n + i.qty, 0);
}
