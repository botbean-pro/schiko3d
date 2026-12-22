import { useRef, useState } from "react";
import { radii } from "~/config/theme";
import { useDialog } from "~/lib/useDialog";
import { Button } from "~/components/Button/Button";
import { MediaFrame } from "~/components/MediaFrame/MediaFrame";
import "./Lightbox.css";

export type LightboxProps = {
  images: string[];
  alt: string;
  /** Which photo is showing. `null` closes the viewer. */
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

/**
 * Full-screen photo viewer. Arrows, swipe, dots and the arrow keys move
 * between photos; Escape, the X or a click outside the photo closes it.
 */
export function Lightbox({ images, alt, index, onIndexChange, onClose }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { shown, onCancel } = useDialog(ref, index !== null, onClose);

  // While it fades out, it keeps showing the photo it was on.
  const [last, setLast] = useState(index ?? 0);
  if (index !== null && index !== last) setLast(index);

  return (
    <dialog
      ref={ref}
      className="lightbox"
      tabIndex={-1}
      onKeyDown={(event) => {
        // Arrow keys work straight away, before anything inside is focused.
        if (event.target !== event.currentTarget || index === null) return;
        const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        if (step) onIndexChange((index + step + images.length) % images.length);
      }}
      aria-label={`${alt} photos`}
      onCancel={onCancel}
      onClose={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {shown && (
        <>
          <MediaFrame
            className="lightbox__frame"
            images={images}
            alt={alt}
            radius={radii.xl}
            sizes="(min-width: 1248px) 1200px, 100vw"
            index={index ?? last}
            onIndexChange={onIndexChange}
            arrows
            dots
          />
          <Button className="lightbox__close" variant="white" size="sm" onClick={onClose} aria-label="Close photo">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          </Button>
        </>
      )}
    </dialog>
  );
}
