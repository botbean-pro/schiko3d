import { radii } from "~/config/theme";
import { Squircle } from "~/components/Squircle/Squircle";
import { useImageStatus } from "~/lib/useImageStatus";
import type { FloatingItem } from "./types";

/** Default look for a floating item: the image on a G3 tile, or its name until there's an image. */
export function FloatingTile<T>({ item }: { item: FloatingItem<T> }) {
  const { failed, imgProps } = useImageStatus(item.image);
  const image = failed ? undefined : item.image;

  if (item.shape === "cutout" && image) {
    return <img className="ftile__cutout" src={image} alt="" draggable={false} {...imgProps} />;
  }

  const circle = item.shape === "circle";
  return (
    <Squircle
      as="span"
      className={`ftile ftile--${item.tone ?? "light"}`}
      radius={circle ? radii.pill : radii.lg}
      exponent={circle ? 2 : undefined}
    >
      {image ? (
        <img className="ftile__img" src={image} alt="" draggable={false} {...imgProps} />
      ) : (
        <span className="ftile__label">{item.label}</span>
      )}
    </Squircle>
  );
}
