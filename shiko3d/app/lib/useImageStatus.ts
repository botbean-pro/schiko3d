import { useCallback, useState } from "react";

/**
 * Tracks whether an <img> failed to load, so a missing photo can fall back to a
 * placeholder. Also catches errors that happen before React hydrates (the
 * onError event is missed then), by checking the image when it mounts.
 *
 *   const { failed, imgProps } = useImageStatus(src);
 *   {src && !failed ? <img src={src} {...imgProps} /> : <Placeholder />}
 */
export function useImageStatus(src: string | undefined) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(src) && failedSrc === src;

  const ref = useCallback(
    (img: HTMLImageElement | null) => {
      if (img && img.complete && img.naturalWidth === 0 && src) setFailedSrc(src);
    },
    [src],
  );
  const onError = useCallback(() => src && setFailedSrc(src), [src]);

  return { failed, imgProps: { ref, onError } };
}
