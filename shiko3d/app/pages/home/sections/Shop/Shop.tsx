import { startTransition, useState, ViewTransition } from "react";
import { site } from "~/config/site";
import { radii } from "~/config/theme";
import type { Category, Product } from "~/data/products";
import { Button } from "~/components/Button/Button";
import { PrintHead } from "~/components/PrintHead/PrintHead";
import { PrintedText } from "~/components/PrintedText/PrintedText";
import { ProductCard } from "~/components/ProductCard/ProductCard";
import { Blob } from "~/components/Shapes/Shapes";
import { Squircle } from "~/components/Squircle/Squircle";
import "./Shop.css";

export type ShopProps = {
  categories: Category[];
  products: Product[];
  onOpen: (product: Product) => void;
};

const ALL = "all";

/**
 * The shop: every product in one grid, with buttons to show one section at a
 * time. Sections with nothing in them yet show up as a "coming soon" tile.
 */
export function Shop({ categories, products, onOpen }: ShopProps) {
  const [filter, setFilter] = useState(ALL);
  const inCategory = (id: string) => products.filter((p) => p.category === id);
  const stocked = categories.filter((c) => inCategory(c.id).length > 0);
  const upcoming = categories.filter((c) => inCategory(c.id).length === 0);
  // In section order, then anything whose section isn't listed.
  const ordered = [
    ...categories.flatMap((c) => inCategory(c.id)),
    ...products.filter((p) => !categories.some((c) => c.id === p.category)),
  ];
  const shown = filter === ALL ? ordered : inCategory(filter);
  const active = categories.find((c) => c.id === filter);

  // The cards only animate once someone picks a section. Otherwise the browser may also do it
  // while the page loads, which freezes the screen for a moment on phones.
  const [animated, setAnimated] = useState(false);
  const card = animated ? ({ enter: "card-in", exit: "card-out" } as const) : ({ default: "none" } as const);

  // Inside a transition, so the cards glide to their new places (where the browser supports it).
  const pick = (id: string) => {
    setAnimated(true);
    startTransition(() => setFilter(id));
  };

  return (
    <section id="shop" className="shop" aria-labelledby="shop-title">
      <Blob className="shop__blob" seed={88} />
      <div className="shop__inner">
        <header className="shop__head">
          <div className="shop__heading">
            <PrintedText as="h2" id="shop-title" className="shop__title" text={site.shop.title} wobble={0.7} />
            <p className="shop__intro">{site.shop.intro}</p>
          </div>
          {stocked.length > 1 && (
            <div className="shop__filters" role="group" aria-label="Show">
              <FilterButton label="All" count={products.length} pressed={filter === ALL} onClick={() => pick(ALL)} />
              {stocked.map((category) => (
                <FilterButton
                  key={category.id}
                  label={category.title}
                  count={inCategory(category.id).length}
                  pressed={filter === category.id}
                  onClick={() => pick(category.id)}
                />
              ))}
            </div>
          )}
        </header>

        <p className="sr-only" aria-live="polite">
          {active ? `Showing ${active.title}: ${shown.length}` : ""}
        </p>

        <ul className="shop__grid">
          {shown.map((product) => (
            <ViewTransition key={product.id} {...card}>
              <li className="shop__cell">
                <ProductCard product={product} onOpen={onOpen} headingLevel={3} />
              </li>
            </ViewTransition>
          ))}
          {filter === ALL &&
            upcoming.map((category) => (
              <ViewTransition key={category.id} {...card}>
                <li className="shop__cell">
                  <SoonTile category={category} />
                </li>
              </ViewTransition>
            ))}
        </ul>
        {shown.length === 0 && upcoming.length === 0 && <p className="shop__empty">{site.shop.emptyText}</p>}
      </div>
    </section>
  );
}

function FilterButton({ label, count, pressed, onClick }: { label: string; count: number; pressed: boolean; onClick: () => void }) {
  return (
    <Button size="sm" variant={pressed ? "solid" : "soft"} aria-pressed={pressed} onClick={onClick}>
      {label}
      <Squircle as="span" className="shop__count" radius={radii.pill}>
        {count}
      </Squircle>
    </Button>
  );
}

/** A section with nothing in it yet: a print that's still on the bed. */
function SoonTile({ category }: { category: Category }) {
  return (
    <Squircle className="soon" radius={radii.xl}>
      <span className="soon__art" aria-hidden="true">
        <span className="soon__print" />
        <PrintHead className="soon__head" />
      </span>
      <h3 className="soon__title">{category.title}</h3>
      <p className="soon__text">{category.emptyText ?? site.shop.emptyText}</p>
    </Squircle>
  );
}
