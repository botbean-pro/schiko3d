import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ElementType, KeyboardEvent } from "react";
import { radii } from "~/config/theme";
import { hashString } from "~/lib/curves";
import { prefersReducedMotion } from "~/lib/scroll";
import { useImageStatus } from "~/lib/useImageStatus";
import { Blob } from "~/components/Shapes/Shapes";
import { Squircle } from "~/components/Squircle/Squircle";
import "./MediaFrame.css";

export type MediaFrameProps = {
  /** One photo. */
  src?: string;
  /** Several photos side by side in a strip. Wins over `src`. */
  images?: string[];
  alt: string;
  /** Text shown on the placeholder when there's no photo yet. */
  label?: string;
  /** Keeps each placeholder's blob shape stable. */
  seed?: string;
  radius?: number;
  fit?: "contain" | "cover";
  /**
   * Flick through the photos by itself while this is true (like hovering a shop
   * card). Leave it out for photos that only move when the visitor moves them.
   */
  playing?: boolean;
  /** ms per photo while playing. */
  interval?: number;
  /** Show dots to jump to each photo. */
  dots?: boolean;
  /** Show previous / next arrows, and allow swiping. */
  arrows?: boolean;
  /** Which photo is showing, if the parent wants to control it. */
  index?: number;
  onIndexChange?: (index: number) => void;
  /** Called when the photo is clicked (not swiped), e.g. to open it bigger. */
  onPhotoClick?: (index: number) => void;
  as?: ElementType;
  className?: string;
};

const SWIPE = 40;

/**
 * Photos clipped to a G3 squircle. Without a photo it shows a placeholder with
 * print-layer stripes and a blob, so layouts look right before photos exist.
 */
export function MediaFrame({
  src,
  images,
  alt,
  label,
  seed = alt,
  radius = radii.lg,
  fit = "contain",
  playing = false,
  interval = 1100,
  dots = false,
  arrows = false,
  index: controlledIndex,
  onIndexChange,
  onPhotoClick,
  as = "div",
  className,
}: MediaFrameProps) {
  const list = images && images.length > 0 ? images : src ? [src] : [];
  const listKey = list.join("|");
  const count = list.length;
  const { failed, imgProps } = useImageStatus(count === 1 ? list[0] : undefined);

  const [ownIndex, setOwnIndex] = useState(0);
  const index = controlledIndex ?? ownIndex;
  const setIndex = (next: number) => {
    const wrapped = ((next % count) + count) % count;
    setOwnIndex(wrapped);
    onIndexChange?.(wrapped);
  };
  const latestSet = useRef(setIndex);
  latestSet.current = setIndex;
  const latestIndex = useRef(index);
  latestIndex.current = index;

  // Extra photos only load once someone shows interest, so the shop doesn't download them all up front.
  const interactive = dots || arrows;
  const [armed, setArmed] = useState(interactive);
  const active = playing && count > 1;

  // A new set of photos (another option picked) starts from its cover.
  useEffect(() => setOwnIndex(0), [listKey]);

  // Auto-play (shop card hover only). Goes back to the cover when it stops.
  useEffect(() => {
    if (!active) {
      if (controlledIndex === undefined) setOwnIndex(0);
      return;
    }
    setArmed(true);
    if (prefersReducedMotion()) return;
    latestSet.current(latestIndex.current + 1);
    const timer = window.setInterval(() => latestSet.current(latestIndex.current + 1), interval);
    return () => window.clearInterval(timer);
  }, [active, listKey, interval]);

  // Swipe: remember where the press started; a short press is a click.
  const press = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const empty = count === 0 || failed;
  const shown = Math.min(index, Math.max(count - 1, 0));
  const many = !empty && count > 1;

  return (
    <Squircle
      as={as}
      className={`media${onPhotoClick && !empty ? " media--zoomable" : ""}${className ? ` ${className}` : ""}`}
      radius={radius}
      clip
      onKeyDown={
        arrows && many
          ? (event: KeyboardEvent) => {
              if (event.key === "ArrowLeft") setIndex(shown - 1);
              if (event.key === "ArrowRight") setIndex(shown + 1);
            }
          : undefined
      }
    >
      {empty ? (
        <span
          className="media__ph"
          {...(alt ? { role: "img", "aria-label": `${alt} (photo coming soon)` } : { "aria-hidden": true })}
        >
          <Blob className="media__blob" seed={hashString(seed)} wobble={0.16} />
          {label && <span className="media__label">{label}</span>}
        </span>
      ) : (
        <span
          className="media__strip"
          style={{ "--idx": shown } as CSSProperties}
          onPointerDown={
            arrows && many
              ? (event) => {
                  press.current = { x: event.clientX, y: event.clientY };
                  swiped.current = false;
                }
              : undefined
          }
          onPointerUp={
            arrows && many
              ? (event) => {
                  const start = press.current;
                  press.current = null;
                  if (!start) return;
                  const dx = event.clientX - start.x;
                  if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
                    swiped.current = true;
                    setIndex(shown + (dx < 0 ? 1 : -1));
                  }
                }
              : undefined
          }
          onClick={
            onPhotoClick
              ? () => {
                  if (!swiped.current) onPhotoClick(shown);
                  swiped.current = false;
                }
              : undefined
          }
        >
          {list.map((url, i) =>
            i === 0 || armed ? (
              <img
                key={url}
                className={`media__img media__img--${fit}`}
                src={url}
                alt={i === shown ? alt : ""}
                aria-hidden={i === shown ? undefined : true}
                loading={i === 0 ? "lazy" : "eager"}
                draggable={false}
                {...(count === 1 ? imgProps : null)}
              />
            ) : (
              <span key={url} className="media__img" />
            ),
          )}
        </span>
      )}

      {onPhotoClick && !empty && (
        <button type="button" className="media__zoom" onClick={() => onPhotoClick(shown)} aria-label="View photo bigger">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      {arrows && many && (
        <>
          <button type="button" className="media__arrow media__arrow--prev" onClick={() => setIndex(shown - 1)} aria-label="Previous photo">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className="media__arrow media__arrow--next" onClick={() => setIndex(shown + 1)} aria-label="Next photo">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </>
      )}

      {dots && many && (
        <span className="media__dots">
          {list.map((url, i) => (
            <button
              key={url}
              type="button"
              className="media__dot"
              aria-label={`Photo ${i + 1} of ${count}`}
              aria-current={i === shown || undefined}
              onClick={() => setIndex(i)}
            />
          ))}
        </span>
      )}
    </Squircle>
  );
}
