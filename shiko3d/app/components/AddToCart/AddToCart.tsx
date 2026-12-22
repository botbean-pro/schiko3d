import { useEffect, useState } from "react";
import type { Product } from "~/data/products";
import { cart } from "~/lib/cart";
import { flyToCart } from "~/lib/flyToCart";
import { describeSelection, resolveVariant, type Selection } from "~/lib/variants";
import { Button, type ButtonSize } from "~/components/Button/Button";

export type AddToCartProps = {
  product: Product;
  /** The color / style picked, for products with options. */
  selection?: Selection;
  size?: ButtonSize;
  /** Text on the button. Default "Add to cart". */
  label?: string;
  className?: string;
};

/**
 * Adds the product (and the variant picked) to the cart, then says "Added" for
 * a moment. Its photo flies to the cart from the nearest [data-fly-root]'s photo.
 */
export function AddToCart({ product, selection, size = "md", label = "Add to cart", className }: AddToCartProps) {
  const [added, setAdded] = useState(0);
  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(0), 1600);
    return () => window.clearTimeout(timer);
  }, [added]);

  if (resolveVariant(product, selection).soldOut) {
    return (
      <Button variant="soft" size={size} className={className} disabled>
        Sold out
      </Button>
    );
  }

  const picked = selection ? describeSelection(product, selection) : "";
  return (
    <Button
      variant="solid"
      size={size}
      className={className}
      onClick={(event) => {
        cart.add(product, selection);
        setAdded((n) => n + 1);
        const frame = event.currentTarget.closest("[data-fly-root]")?.querySelector(".media");
        // The copy that's already on screen, so nothing has to download before it takes off.
        const shown = frame?.querySelector<HTMLImageElement>(".media__strip:not(.media__strip--leaving) img");
        flyToCart(frame, shown?.currentSrc || resolveVariant(product, selection).image);
      }}
      aria-label={`${label}: ${product.name}${picked ? ` (${picked})` : ""}`}
    >
      {added ? "Added ✓" : label}
      <span className="sr-only" aria-live="polite">
        {added ? `${product.name} added to cart` : ""}
      </span>
    </Button>
  );
}
