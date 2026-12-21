import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { AllHTMLAttributes, CSSProperties, ElementType, ReactNode, Ref, RefObject } from "react";
import { curve } from "~/config/theme";
import { squirclePath } from "~/lib/squircle";
import "./Squircle.css";

export type SquircleProps = Omit<AllHTMLAttributes<HTMLElement>, "as"> & {
  /** Which element (or component, like a router Link) to render. Default "div". */
  as?: ElementType;
  /** Corner size in px. Use 9999 for a capsule. */
  radius?: number;
  /** Corner smoothness. See config/theme.ts. */
  exponent?: number;
  /** Also clip the content (images) to the shape. */
  clip?: boolean;
  /** Quick overrides. Prefer setting --sq-fill / --sq-stroke / --sq-stroke-width / --sq-shadow in CSS. */
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  /** Passed through when `as` is a router Link. */
  to?: string;
  ref?: Ref<HTMLElement>;
  children?: ReactNode;
};

/**
 * A box with G3-smooth corners. The shape is drawn as an SVG behind the
 * content and redrawn whenever the box changes size, so fill, border, shadow
 * and focus ring all follow the true curve. Style it with CSS variables:
 *
 *   .my-card { --sq-fill: white; --sq-stroke: navy; --sq-stroke-width: 2px;
 *              --sq-shadow: drop-shadow(0 8px 16px rgb(0 0 0 / .1)); }
 */
export function Squircle({
  as: Tag = "div",
  radius = 24,
  exponent = curve.exponent,
  clip = false,
  fill,
  stroke,
  strokeWidth,
  className,
  style,
  children,
  ref,
  ...rest
}: SquircleProps) {
  const node = useRef<HTMLElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const clipId = `sq${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const setRef = useCallback(
    (el: HTMLElement | null) => {
      node.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) (ref as RefObject<HTMLElement | null>).current = el;
    },
    [ref],
  );

  useLayoutEffect(() => {
    const el = node.current;
    if (!el) return;
    // offsetWidth/Height ignore CSS transforms, so rotating or scaling the box doesn't distort the curve.
    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      setSize((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const d = useMemo(
    () => (size ? squirclePath({ width: size.w, height: size.h, radius, exponent }) : ""),
    [size, radius, exponent],
  );

  const vars: Record<string, string> = { "--sq-r": `${radius}px` };
  if (fill) vars["--sq-fill"] = fill;
  if (stroke) vars["--sq-stroke"] = stroke;
  if (strokeWidth != null) vars["--sq-stroke-width"] = `${strokeWidth}px`;

  const finalStyle = {
    ...vars,
    ...style,
    ...(clip && d ? { clipPath: `path("${d}")` } : null),
  } as CSSProperties;

  return (
    <Tag
      ref={setRef}
      className={className ? `sq ${className}` : "sq"}
      style={finalStyle}
      data-sq={d ? "ready" : "pending"}
      data-sq-clip={clip || undefined}
      {...rest}
    >
      <svg className="sq__bg" aria-hidden="true" focusable="false">
        {d && (
          <>
            <defs>
              <clipPath id={clipId}>
                <path d={d} />
              </clipPath>
            </defs>
            <path className="sq__fill" d={d} />
            <path className="sq__stroke" d={d} clipPath={`url(#${clipId})`} />
            <path className="sq__ring" d={d} />
          </>
        )}
      </svg>
      {children}
    </Tag>
  );
}
