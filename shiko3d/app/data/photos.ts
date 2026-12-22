/**
 * Finds product photos by file name, so adding photos never needs code changes.
 *
 * Photos live in app/assets/products/<folder>/ and are named after what they show,
 * with a number for each extra shot:
 *
 *   sword-1.jpg, sword-2.jpg, sword-3.jpg   ->  photos("minecraft-keychains", "sword")
 *   main.jpg                                ->  photos("hogwarts-pen-stand", "main")
 *
 * Any of .jpg .jpeg .png .webp .avif works, in any case. Numbers set the order
 * (the first one is the cover photo). A file without a number comes first.
 *
 * Building the site also makes smaller copies of every photo, and each screen
 * downloads the size it needs (see photoSizes), so big photos are fine.
 */

const files = import.meta.glob("../assets/products/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const shopSizes = import.meta.glob(
  ["../assets/products/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}", "!../assets/products/**/*-cutout*"],
  { eager: true, query: { w: "360;720;1080;1400", withoutEnlargement: "", format: "webp", quality: "80", as: "srcset" }, import: "default" },
) as Record<string, string>;

// The see-through cut-outs that float in the hero are shown much smaller.
const cutoutSizes = import.meta.glob("../assets/products/**/*-cutout*.{png,webp,avif,PNG,WEBP,AVIF}", {
  eager: true,
  query: { w: "180;300", withoutEnlargement: "", format: "webp", quality: "85", as: "srcset" },
  import: "default",
}) as Record<string, string>;

const sizes = new Map(Object.entries({ ...shopSizes, ...cutoutSizes }).map(([path, srcset]) => [files[path], srcset]));

/** The other sizes of a photo from photos(), for an <img>'s srcSet. Undefined for any other image. */
export function photoSizes(url: string | undefined): string | undefined {
  return url ? sizes.get(url) : undefined;
}

const PATTERN = /\/assets\/products\/(.+)\/([^/]+?)(?:[-_ ](\d+))?\.[a-z]+$/i;

type Found = { folder: string; name: string; n: number; url: string };

const found: Found[] = Object.entries(files).flatMap(([path, url]) => {
  const m = path.match(PATTERN);
  if (!m) return [];
  return [{ folder: m[1].toLowerCase(), name: m[2].toLowerCase(), n: m[3] ? Number(m[3]) : 0, url }];
});

/** Every photo of `name` in `folder`, in number order. Empty until you add some. */
export function photos(folder: string, name: string): string[] {
  const f = folder.toLowerCase();
  const n = name.toLowerCase();
  return found
    .filter((p) => p.folder === f && p.name === n)
    .sort((a, b) => a.n - b.n)
    .map((p) => p.url);
}
