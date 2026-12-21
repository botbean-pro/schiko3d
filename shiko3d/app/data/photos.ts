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
 */

const files = import.meta.glob("../assets/products/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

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
