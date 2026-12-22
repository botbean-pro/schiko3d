import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ElementType, KeyboardEvent } from "react";
import { radii } from "~/config/theme";
import { photoSizes } from "~/data/photos";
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
   * How wide the photo is on screen, like an <img>'s `sizes` ("72px", or
   * "(max-width: 560px) 45vw, 300px"), so phones download a small enough copy.
   */
  sizes?: string;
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
/** Longest a photo change waits for the new photo to load before fading anyway (ms). */
const SWAP_WAIT_MS = 900;
/** How long the old photo takes to fade out. Matches --dur-photo in app.css (ms). */
const SWAP_FADE_MS = 420;

/** Photos of the option picked before, fading out on top of the new ones. */
type Leaving = { key: string; list: string[]; index: number; fading: boolean };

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
  sizes,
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
  const strip = useRef<HTMLSpanElement>(null);

  const empty = count === 0 || failed;
  const shown = Math.min(index, Math.max(count - 1, 0));
  const many = !empty && count > 1;

  // Another option picked: the new set starts from its cover, and the old photo stays
  // on top until the new one can be drawn, then fades away. So the frame never blinks empty.
  const [seen, setSeen] = useState({ key: listKey, list, index: shown, empty });
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  if (seen.key !== listKey) {
    setSeen({ key: listKey, list, index: shown, empty });
    setLeaving(seen.empty ? null : { key: seen.key, list: seen.list, index: seen.index, fading: false });
    if (controlledIndex === undefined) setOwnIndex(0);
  } else if (seen.index !== shown || seen.empty !== empty) {
    setSeen({ ...seen, index: shown, empty });
  }

  useEffect(() => {
    if (!leaving) return;
    if (leaving.fading) {
      // Normally the fade's transitionend clears it; this catches a missed one.
      const timer = window.setTimeout(() => setLeaving(null), SWAP_FADE_MS + 200);
      return () => window.clearTimeout(timer);
    }
    let done = false;
    const fade = () => {
      if (done) return;
      done = true;
      if (prefersReducedMotion()) setLeaving(null);
      else setLeaving((l) => (l && l.key === leaving.key ? { ...l, fading: true } : l));
    };
    const timer = window.setTimeout(fade, SWAP_WAIT_MS);
    const next = strip.current?.children[shown];
    if (next instanceof HTMLImageElement) next.decode().then(fade, fade);
    else fade();
    return () => {
      done = true;
      window.clearTimeout(timer);
    };
  }, [leaving]);

  // Auto-play (shop card hover only). Goes back to the cover when it stops.
  useEffect(() => {
    if (!active) {
      if (controlledIndex === undefined) setOwnIndex(0);
      return;
    }
    setArmed(true);
    if (prefersReducedMotion()) return;
    // Slides on only once the next photo has loaded, so it never slides onto an empty frame.
    let timer = 0;
    const step = () => {
      const next = strip.current?.children[(latestIndex.current + 1) % count];
      const ready = next instanceof HTMLImageElement && next.complete;
      if (ready) latestSet.current(latestIndex.current + 1);
      timer = window.setTimeout(step, ready ? interval : 100);
    };
    step();
    return () => window.clearTimeout(timer);
  }, [active, listKey, interval]);

  // Decode the photos either side ahead of time, so sliding to them doesn't stutter.
  useEffect(() => {
    if (!armed || !many) return;
    const photos = strip.current?.children;
    for (const i of [shown + 1, shown - 1]) {
      const img = photos?.[(i + count) % count];
      if (img instanceof HTMLImageElement) img.decode().catch(() => {});
    }
  }, [armed, many, shown, count, listKey]);

  // Swipe: remember where the press started; a short press is a click.
  const press = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const photosOf = (urls: string[], current: boolean) =>
    urls.map((url, i) =>
      i === 0 || armed ? (
        <img
          key={url}
          className={`media__img media__img--${fit}`}
          sizes={sizes}
          srcSet={sizes ? photoSizes(url) : undefined}
          src={url}
          alt={current && i === shown ? alt : ""}
          aria-hidden={current && i === shown ? undefined : true}
          loading={i === 0 && !interactive ? "lazy" : "eager"}
          draggable={false}
          {...(current && count === 1 ? imgProps : null)}
        />
      ) : (
        <span key={url} className="media__img" />
      ),
    );

  // The current strip and the one fading out share a keyed list, so the fading one keeps
  // its <img> elements (already drawn) instead of being rebuilt.
  const strips = [...(empty ? [] : [{ key: listKey, list, current: true }]), ...(leaving ? [{ ...leaving, current: false }] : [])];

  return (
    <Squircle
      as={as}
      className={`media${onPhotoClick && !empty ? " media--zoomable" : ""}${className ? ` ${className}` : ""}`}
      radius={radius}
      clip
      data-swap={leaving?.fading ? "" : undefined}
      onKeyDown={
        arrows && many
          ? (event: KeyboardEvent) => {
              if (event.key === "ArrowLeft") setIndex(shown - 1);
              if (event.key === "ArrowRight") setIndex(shown + 1);
            }
          : undefined
      }
    >
      {empty && (
        <span
          className="media__ph"
          {...(alt ? { role: "img", "aria-label": `${alt} (photo coming soon)` } : { "aria-hidden": true })}
        >
          <Blob className="media__blob" seed={hashString(seed)} wobble={0.16} />
          {label && <span className="media__label">{label}</span>}
        </span>
      )}

      {strips.map((s) =>
        s.current ? (
          <span
            key={s.key}
            ref={strip}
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
            {photosOf(s.list, true)}
          </span>
        ) : (
          <span
            key={s.key}
            className="media__strip media__strip--leaving"
            data-fading={leaving?.fading ? "" : undefined}
            style={{ "--idx": leaving?.index ?? 0 } as CSSProperties}
            aria-hidden="true"
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget && event.propertyName === "opacity") setLeaving(null);
            }}
          >
            {photosOf(s.list, false)}
          </span>
        ),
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
