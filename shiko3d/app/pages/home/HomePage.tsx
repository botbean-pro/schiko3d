import { useMemo, useState } from "react";
import { site } from "~/config/site";
import { categories, products, type Product } from "~/data/products";
import { heroPhotos, type Selection } from "~/lib/variants";
import { ProductModal } from "~/components/ProductModal/ProductModal";
import type { FloatingItem } from "./components/FloatingBackground/FloatingBackground";
import { Hero } from "./sections/Hero/Hero";
import { Shop } from "./sections/Shop/Shop";

type Inspected = { product: Product; selection?: Selection };

/**
 * Decides what floats in the hero. By default: every product marked
 * `floating`, repeated `copiesPerProduct` times. Copies take turns showing each
 * variant's hero cut-out (`floatImage`: sword, pickaxe, axe...), and opening
 * one starts the popup on that variant. No cut-outs yet = name tiles. Replace this with any list you like; each item just needs an
 * id, a label and (ideally) an image.
 */
function buildFloatingItems(list: Product[]): FloatingItem<Inspected>[] {
  const darkEvery = site.hero.darkTileEvery;
  let index = 0;
  return list
    .filter((product) => product.floating)
    .flatMap((product) => {
      const options = typeof product.floating === "object" ? product.floating : {};
      const photos = heroPhotos(product);
      const copies = Math.max(site.hero.copiesPerProduct, Math.min(photos.length, site.hero.maxCopiesPerProduct));
      return Array.from({ length: copies }, (_, copy) => {
        index++;
        const circle = options.shape === "circle";
        const photo = photos.length > 0 ? photos[copy % photos.length] : undefined;
        return {
          id: `${product.id}-${copy}`,
          label: product.name,
          image: photo?.image,
          size: options.size,
          aspect: circle ? 1 : options.aspect,
          shape: options.shape,
          tone: darkEvery > 0 && index % darkEvery === 0 ? "dark" : "light",
          data: { product, selection: photo?.selection },
        } satisfies FloatingItem<Inspected>;
      });
    });
}

export function HomePage() {
  const [selected, setSelected] = useState<Inspected | null>(null);
  const floatingItems = useMemo(() => buildFloatingItems(products), []);

  return (
    <>
      <Hero items={floatingItems} onInspect={(item) => item.data && setSelected(item.data)} />
      <Shop categories={categories} products={products} onOpen={(product) => setSelected({ product })} />
      <ProductModal
        product={selected?.product ?? null}
        initialSelection={selected?.selection}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
