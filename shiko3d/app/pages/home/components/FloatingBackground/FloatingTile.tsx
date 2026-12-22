import { radii } from "~/config/theme";
import { photoSizes } from "~/data/photos";
import { Squircle } from "~/components/Squircle/Squircle";
import { useImageStatus } from "~/lib/useImageStatus";
import type { FloatingItem } from "./types";

/** Default look for a floating item: the image on a G3 tile, or its name until there's an image. */
export function FloatingTile<T>({ item }: { item: FloatingItem<T> }) {
  const { failed, imgProps } = useImageStatus(item.image);
  const image = failed ? undefined : item.image;
  const width = item.size ?? 120;
  const photo = {
    // Phones show them at 0.62 of the size (--floaty-scale), so they can use a smaller copy.
    sizes: `(max-width: 560px) ${Math.round(width * 0.62)}px, ${width}px`,
    srcSet: photoSizes(image),
    src: image,
    alt: "",
    draggable: false,
    // Decoration: the fonts and scripts go first.
    fetchPriority: "low" as const,
    ...imgProps,
  };

  if (item.shape === "cutout" && image) return <img className="ftile__cutout" {...photo} />;

  const circle = item.shape === "circle";
  return (
    <Squircle
      as="span"
      className={`ftile ftile--${item.tone ?? "light"}`}
      radius={circle ? radii.pill : radii.lg}
      exponent={circle ? 2 : undefined}
    >
      {image ? (
        <img className="ftile__img" {...photo} />
      ) : (
        <span className="ftile__label">{item.label}</span>
      )}
    </Squircle>
  );
}
