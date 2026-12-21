import { useEffect, useRef } from "react";
import { radii } from "~/config/theme";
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
  const open = index !== null;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={`${alt} photos`}
      onClose={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open && (
        <>
          <MediaFrame
            className="lightbox__frame"
            images={images}
            alt={alt}
            radius={radii.xl}
            index={index}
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
