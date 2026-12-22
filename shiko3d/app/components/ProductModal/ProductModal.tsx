import { useRef, useState } from "react";
import { radii } from "~/config/theme";
import type { Product } from "~/data/products";
import { defaultSelection, priceRange, resolveVariant, type Selection } from "~/lib/variants";
import { AddToCart } from "~/components/AddToCart/AddToCart";
import { cart, useCart } from "~/lib/cart";
import { useDialog } from "~/lib/useDialog";
import { Button } from "~/components/Button/Button";
import { Lightbox } from "~/components/Lightbox/Lightbox";
import { MediaFrame } from "~/components/MediaFrame/MediaFrame";
import { OptionPicker, type ChoicePreview } from "~/components/OptionPicker/OptionPicker";
import { Price } from "~/components/Price/Price";
import { Squircle } from "~/components/Squircle/Squircle";
import "./ProductModal.css";

export type ProductModalProps = {
  /** The product to show. `null` closes the popup. */
  product: Product | null;
  /** Which color / style to start on (e.g. the one that was floating). Default: the first of each. */
  initialSelection?: Selection;
  onClose: () => void;
};

/**
 * The buy / more info popup. Built on the native <dialog>, so Escape closes it,
 * focus stays inside while it's open and screen readers treat it as a dialog.
 */
export function ProductModal({ product, initialSelection, onClose }: ProductModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { shown, onCancel } = useDialog(dialogRef, product !== null, onClose);

  // While the popup fades out, it keeps showing the product that was open.
  const [last, setLast] = useState(product ? { product, initialSelection } : null);
  if (product && (last?.product !== product || last.initialSelection !== initialSelection)) {
    setLast({ product, initialSelection });
  }
  const current = product ? { product, initialSelection } : shown ? last : null;

  return (
    <dialog
      ref={dialogRef}
      className="pmodal"
      tabIndex={-1}
      aria-labelledby="pmodal-title"
      onCancel={onCancel}
      onClose={(event) => {
        // The photo viewer is a dialog inside this one; its close event reaches here too.
        if (event.target === event.currentTarget) onClose();
      }}
      onClick={(event) => {
        // A click on the dimmed area outside the card closes it.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {current && (
        // Keyed so the picked options start fresh for each product opened.
        <ModalCard
          key={`${current.product.id}:${JSON.stringify(current.initialSelection ?? {})}`}
          product={current.product}
          initialSelection={current.initialSelection}
          onClose={onClose}
        />
      )}
    </dialog>
  );
}

function ModalCard({ product, initialSelection, onClose }: { product: Product; initialSelection?: Selection; onClose: () => void }) {
  const [selection, setSelection] = useState(() => defaultSelection(product, initialSelection));
  const [photo, setPhoto] = useState(0);
  const { items } = useCart();
  const [zoomed, setZoomed] = useState(false);
  const variant = resolveVariant(product, selection);
  const description = product.description ?? product.blurb;
  const range = priceRange(product);

  // Photo boxes show what each choice would look like (and cost) with everything else as picked.
  const previewsFor = (optionId: string, choiceIds: string[]) => {
    const previews: Record<string, ChoicePreview> = {};
    for (const id of choiceIds) {
      const v = resolveVariant(product, { ...selection, [optionId]: id });
      const showPrice = range.min !== range.max || v.compareAt !== undefined;
      previews[id] = { images: v.images, price: showPrice ? v.price : undefined, compareAt: v.compareAt };
    }
    return previews;
  };

  return (
    <Squircle className="pmodal__card" radius={radii.xl} data-fly-root="">
      <Button className="pmodal__close" variant="white" size="sm" onClick={onClose} aria-label="Close">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </Button>
      <MediaFrame
        className="pmodal__media"
        images={variant.images}
        alt={product.name}
        seed={product.id}
        radius={radii.lg}
        sizes="(max-width: 720px) 95vw, 410px"
        index={photo}
        onIndexChange={setPhoto}
        onPhotoClick={(i) => {
          setPhoto(i);
          setZoomed(true);
        }}
        arrows
        dots
      />
      <Lightbox
        images={variant.images}
        alt={product.name}
        index={zoomed ? photo : null}
        onIndexChange={setPhoto}
        onClose={() => setZoomed(false)}
      />
      <div className="pmodal__info">
        <h2 id="pmodal-title" className="pmodal__title">
          {product.name}
        </h2>
        {/* Keyed by price, so a new price slides in when another option costs something else. */}
        <p key={`${variant.price}/${variant.compareAt ?? ""}`} className="pmodal__price">
          <Price price={variant.price} compareAt={variant.compareAt} showSaving />
        </p>
        {description && <p className="pmodal__desc">{description}</p>}
        {product.options && product.options.length > 0 && (
          <div className="pmodal__options">
            {product.options.map((option) => (
              <OptionPicker
                key={option.id}
                option={option}
                value={selection[option.id]}
                onChange={(choiceId) => {
                  setSelection((s) => ({ ...s, [option.id]: choiceId }));
                  setPhoto(0);
                }}
                previews={
                  option.kind === "box"
                    ? previewsFor(
                        option.id,
                        option.choices.map((c) => c.id),
                      )
                    : undefined
                }
              />
            ))}
          </div>
        )}
        {product.details && product.details.length > 0 && (
          <dl className="pmodal__details">
            {product.details.map((row) => (
              <div key={row.label} className="pmodal__row">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="pmodal__actions">
          <AddToCart product={product} selection={selection} size="lg" />
          {items.length > 0 && (
            <Button
              variant="soft"
              size="lg"
              onClick={() => {
                onClose();
                cart.open();
              }}
            >
              View cart
            </Button>
          )}
        </div>
      </div>
    </Squircle>
  );
}
