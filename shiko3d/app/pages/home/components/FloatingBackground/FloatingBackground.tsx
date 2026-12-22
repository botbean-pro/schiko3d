import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import type MatterJS from "matter-js";
import { prefersReducedMotion } from "~/lib/scroll";
import { createWorld, defaultPhysics, type PhysicsSettings, type WorldController } from "./physics";
import { FloatingTile } from "./FloatingTile";
import type { FloatingItem } from "./types";
import "./FloatingBackground.css";

/** Longest the items wait for the page's fonts before they appear anyway (ms). */
const FONT_WAIT_MS = 1200;

export type { FloatingItem } from "./types";

export type FloatingBackgroundProps<T> = {
  /** What floats. Each item needs a unique id. */
  items: FloatingItem<T>[];
  /** Right-click, press-and-hold, or Enter on a focused item. */
  onInspect?: (item: FloatingItem<T>) => void;
  /** Elements the items bounce off. */
  obstacles?: Array<RefObject<HTMLElement | null>>;
  /** Elements the items don't start behind, but can float behind (like the title). */
  keepClear?: Array<RefObject<HTMLElement | null>>;
  /** Overrides for defaultPhysics (see physics.ts). */
  physics?: Partial<PhysicsSettings>;
  /** Draw items your own way. Defaults to FloatingTile. */
  renderItem?: (item: FloatingItem<T>) => ReactNode;
  /** id of an element that explains how to interact (read out by screen readers). */
  describedBy?: string;
  className?: string;
};

/**
 * A layer of things you can grab, throw and inspect, simulated with 2D physics.
 * Fill whatever box you put it in; walls sit on its edges.
 */
export function FloatingBackground<T>({
  items,
  onInspect,
  obstacles = [],
  keepClear = [],
  physics,
  renderItem = (item) => <FloatingTile item={item} />,
  describedBy,
  className,
}: FloatingBackgroundProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const elements = useRef(new Map<string, HTMLElement>());
  const controller = useRef<WorldController | null>(null);

  // Keep the latest props in refs so the physics world isn't rebuilt on every render.
  const latest = useRef({ items, onInspect, obstacles, keepClear, physics });
  useEffect(() => {
    latest.current = { items, onInspect, obstacles, keepClear, physics };
  });

  const itemsKey = items.map((item) => item.id).join("|");
  const physicsKey = JSON.stringify(physics ?? {});

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;

    // Loaded on demand so the physics engine never runs on the server or blocks first paint.
    // It also waits (briefly) for the fonts, so the text that items start clear of has its final size.
    const fontsReady = Promise.race([document.fonts?.ready, new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS))]);
    Promise.all([import("matter-js"), fontsReady]).then(([mod]) => {
      if (cancelled) return;
      const Matter = ((mod as { default?: typeof MatterJS }).default ?? mod) as typeof MatterJS;
      const { items, obstacles, keepClear, physics } = latest.current;
      const present = (refs: Array<RefObject<HTMLElement | null>>) =>
        refs.map((ref) => ref.current).filter((el): el is HTMLElement => Boolean(el));
      controller.current = createWorld(Matter, {
        container,
        items,
        elements: elements.current,
        obstacles: present(obstacles),
        keepClear: present(keepClear),
        settings: { ...defaultPhysics, ...physics },
        onInspect: (item) => latest.current.onInspect?.(item),
        reducedMotion: prefersReducedMotion(),
      });
    });

    return () => {
      cancelled = true;
      controller.current?.destroy();
      controller.current = null;
    };
  }, [itemsKey, physicsKey]);

  return (
    <div ref={containerRef} className={`floaty${className ? ` ${className}` : ""}`}>
      {items.map((item, index) => (
        <button
          key={item.id}
          type="button"
          ref={(el) => {
            if (el) elements.current.set(item.id, el);
            else elements.current.delete(item.id);
          }}
          className={`floaty__item floaty__item--${item.shape ?? "tile"}`}
          style={{ "--size": item.size ?? 120, "--aspect": item.aspect ?? 1, "--i": index } as CSSProperties}
          aria-label={item.label}
          aria-describedby={describedBy}
          onPointerDown={(event) => controller.current?.pointerDown(item.id, event)}
          onPointerMove={(event) => controller.current?.pointerMove(event)}
          onPointerUp={(event) => controller.current?.pointerUp(event)}
          onPointerCancel={(event) => controller.current?.pointerCancel(event)}
          onLostPointerCapture={(event) => controller.current?.pointerCancel(event)}
          onContextMenu={(event) => {
            event.preventDefault();
            if (controller.current) controller.current.contextMenu(item.id);
            else onInspect?.(item);
          }}
          onClick={(event) => {
            // detail is 0 when the click came from the keyboard (Enter / Space).
            if (event.detail === 0) onInspect?.(item);
          }}
        >
          <span className="floaty__inner">{renderItem(item)}</span>
        </button>
      ))}
    </div>
  );
}
