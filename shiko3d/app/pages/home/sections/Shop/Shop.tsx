import { site } from "~/config/site";
import { radii } from "~/config/theme";
import type { Category, Product } from "~/data/products";
import { smoothHashClick } from "~/lib/scroll";
import { Button } from "~/components/Button/Button";
import { ProductCard } from "~/components/ProductCard/ProductCard";
import { Blob } from "~/components/Shapes/Shapes";
import { Squircle } from "~/components/Squircle/Squircle";
import "./Shop.css";

export type ShopProps = {
  categories: Category[];
  products: Product[];
  onOpen: (product: Product) => void;
};

/** The shop: a jump list of sections, then one grid of cards per section. */
export function Shop({ categories, products, onOpen }: ShopProps) {
  const inCategory = (id: string) => products.filter((p) => p.category === id);

  return (
    <section id="shop" className="shop" aria-labelledby="shop-title">
      <Blob className="shop__blob" seed={88} />
      <div className="shop__inner">
        <header className="shop__head">
          <h2 id="shop-title" className="shop__title">
            {site.shop.title}
          </h2>
          <p className="shop__intro">{site.shop.intro}</p>
          <nav aria-label="Shop sections">
            <ul className="shop__jump">
              {categories.map((category) => (
                <li key={category.id}>
                  <Button
                    href={`#${category.id}`}
                    size="sm"
                    variant="soft"
                    onClick={(event) => smoothHashClick(event, `#${category.id}`, "")}
                  >
                    {category.title}
                    <Squircle as="span" className="shop__count" radius={radii.pill}>
                      {inCategory(category.id).length}
                    </Squircle>
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        {categories.map((category) => (
          <ShopCategory key={category.id} category={category} products={inCategory(category.id)} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

export type ShopCategoryProps = {
  category: Category;
  products: Product[];
  onOpen: (product: Product) => void;
};

export function ShopCategory({ category, products, onOpen }: ShopCategoryProps) {
  const titleId = `${category.id}-title`;
  return (
    <section id={category.id} className="shopcat" aria-labelledby={titleId}>
      <div className="shopcat__head">
        <h3 id={titleId} className="shopcat__title">
          {category.title}
        </h3>
        {category.blurb && <p className="shopcat__blurb">{category.blurb}</p>}
      </div>

      {products.length > 0 ? (
        <ul className="shopcat__grid">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      ) : (
        <Squircle className="shopcat__empty" radius={radii.xl}>
          <p>{category.emptyText ?? site.shop.emptyText}</p>
        </Squircle>
      )}
    </section>
  );
}
