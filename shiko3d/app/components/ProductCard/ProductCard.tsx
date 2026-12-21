import { useState } from "react";
import type { CSSProperties } from "react";
import { radii } from "~/config/theme";
import type { Product } from "~/data/products";
import { priceRange, productPhotos, resolveVariant } from "~/lib/variants";
import { AddToCart } from "~/components/AddToCart/AddToCart";
import { Button } from "~/components/Button/Button";
import { MediaFrame } from "~/components/MediaFrame/MediaFrame";
import { Price } from "~/components/Price/Price";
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
 * One product: photo, name, one-liner, price and Add. Clicking anywhere but Add calls onOpen.
 * Products with options (color, style) get a "Choose" button that opens the popup to pick one.
 */
export function ProductCard({ product, onOpen, headingLevel = 4, className }: ProductCardProps) {
  const Heading = `h${headingLevel}` as const;
  const hasOptions = Boolean(product.options?.length);
  // Hovering the card flicks through one photo of each variant (or all the photos, if it has no variants).
  const covers = productPhotos(product).map((p) => p.image);
  const images = covers.length > 1 ? covers : resolveVariant(product).images;
  const range = priceRange(product);
  const [hovered, setHovered] = useState(false);

  return (
    <Squircle
      as="article"
      className={`pcard${className ? ` ${className}` : ""}`}
      radius={radii.xl}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <MediaFrame className="pcard__media" images={images} alt="" seed={product.id} radius={radii.lg} fit="cover" playing={hovered} />
      <div className="pcard__body">
        <Heading className="pcard__title">
          <button type="button" className="pcard__open" onClick={() => onOpen?.(product)}>
            {product.name}
          </button>
        </Heading>
        {product.blurb && <p className="pcard__blurb">{product.blurb}</p>}
        {hasOptions && (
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
                  <span className="pcard__sr">Colors: {option.choices.map((c) => c.name).join(", ")}</span>
                </li>
              ) : (
                <li key={option.id} className="pcard__count">
                  {option.choices.length} {option.kind === "box" ? "options" : `${option.label.toLowerCase()}s`}
                </li>
              ),
            )}
          </ul>
        )}
      </div>
      <div className="pcard__foot">
        <Price className="pcard__price" price={range.min} from={range.min !== range.max} />
        {hasOptions && !allSoldOut(product) ? (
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
