import { useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { radii } from "~/config/theme";
import type { Product } from "~/data/products";
import { formatPrice } from "~/lib/format";
import { priceRange, productPhotos, resolveVariant } from "~/lib/variants";
import { AddToCart } from "~/components/AddToCart/AddToCart";
import { Button } from "~/components/Button/Button";
import { MediaFrame } from "~/components/MediaFrame/MediaFrame";
import { Squircle } from "~/components/Squircle/Squircle";
import "./ProductCard.css";

export type ProductCardProps = {
  product: Product;
  /** Called when the card is clicked. Usually opens the details popup. */
  onOpen?: (product: Product) => void;
  /** Heading level for the product name, to fit the page outline. Default 4. */
  headingLevel?: 2 | 3 | 4 | 5;
  className?: string;
};

/** Is every color / style of this product sold out? */
function allSoldOut(product: Product) {
  const variants = Object.values(product.variants ?? {});
  if (variants.length === 0) return Boolean(product.soldOut);
  return variants.every((v) => v.soldOut ?? product.soldOut);
}

/**
 * One product: photo with a price sticker, name, one-liner and Add. Clicking
 * anywhere but Add calls onOpen. Products with options (color, style) get a
 * "Choose" button that opens the popup to pick one.
 */
export function ProductCard({ product, onOpen, headingLevel = 4, className }: ProductCardProps) {
  const Heading = `h${headingLevel}` as const;
  const hasOptions = Boolean(product.options?.length);
  const soldOut = allSoldOut(product);
  // Hovering the card flicks through one photo of each variant (or all the photos, if it has no variants).
  const covers = productPhotos(product).map((p) => p.image);
  const images = covers.length > 1 ? covers : resolveVariant(product).images;
  const range = priceRange(product);
  const [hovered, setHovered] = useState(false);

  return (
    <Squircle
      as="article"
      className={`pcard${soldOut ? " pcard--soldout" : ""}${className ? ` ${className}` : ""}`}
      radius={radii.xl}
      data-fly-root=""
      // Only for a mouse: a tap would start loading every photo just as the popup opens.
      onPointerEnter={(event: PointerEvent) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
    >
      <MediaFrame
        className="pcard__media"
        images={images}
        alt=""
        seed={product.id}
        radius={radii.lg}
        fit="cover"
        sizes="(max-width: 560px) 45vw, 300px"
        playing={hovered}
      />
      <div className="pcard__body">
        <Heading className="pcard__title">
          <button type="button" className="pcard__open" onClick={() => onOpen?.(product)}>
            {product.name}
          </button>
        </Heading>
        {product.blurb && <p className="pcard__blurb">{product.blurb}</p>}
      </div>
      <p className="pcard__sticker">
        {range.min !== range.max && <span className="pcard__from">from </span>}
        <span className="pcard__amount">{formatPrice(range.min)}</span>
      </p>
      <div className="pcard__foot">
        {hasOptions ? (
          <ul className="pcard__opts">
            {product.options!.map((option) =>
              option.kind === "color" ? (
                <li key={option.id} className="pcard__swatches">
                  {option.choices.map((c) => (
                    <span
                      key={c.id}
                      className="pcard__swatch"
                      title={c.name}
                      style={{ "--swatch": c.swatch } as CSSProperties}
                    />
                  ))}
                  <span className="sr-only">Colors: {option.choices.map((c) => c.name).join(", ")}</span>
                </li>
              ) : (
                <li key={option.id} className="pcard__count">
                  {option.choices.length} {option.kind === "box" ? "options" : `${option.label.toLowerCase()}s`}
                </li>
              ),
            )}
          </ul>
        ) : (
          <span />
        )}
        {hasOptions && !soldOut ? (
          <Button variant="solid" size="sm" onClick={() => onOpen?.(product)} aria-label={`Choose options for ${product.name}`}>
            Choose
          </Button>
        ) : (
          <AddToCart product={product} size="sm" label="Add" />
        )}
      </div>
    </Squircle>
  );
}
