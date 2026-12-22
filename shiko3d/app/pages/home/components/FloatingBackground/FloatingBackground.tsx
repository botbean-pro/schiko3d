import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import type MatterJS from "matter-js";
import { TOUCH_SCREEN } from "~/lib/device";
import { prefersReducedMotion } from "~/lib/scroll";
import { createWorld, defaultPhysics, type PhysicsSettings, type WorldController } from "./physics";
import { FloatingTile } from "./FloatingTile";
import type { FloatingItem } from "./types";
import "./FloatingBackground.css";

/** Longest the items wait for the page's fonts before they appear anyway (ms). */
const FONT_WAIT_MS = 1200;

/**
 * Where items float on phones and tablets: the middle of each one, in % of the
 * layer, for upright screens (x, y) and sideways ones (wx, wy). Phones use the
 * first few, which sit around the title and button rather than on them.
 */
const SPOTS = [
  { x: 15, y: 15, wx: 7, wy: 30, turn: -14 },
  { x: 85, y: 18, wx: 93, wy: 27, turn: 12 },
  { x: 84, y: 75, wx: 92, wy: 76, turn: -10 },
  { x: 49, y: 11, wx: 24, wy: 10, turn: 8 },
  { x: 17, y: 75, wx: 8, wy: 78, turn: -7 },
  { x: 51, y: 78, wx: 73, wy: 9, turn: 10 },
  { x: 30, y: 29, wx: 27, wy: 90, turn: 14 },
  { x: 70, y: 31, wx: 70, wy: 91, turn: -12 },
  { x: 23, y: 90, wx: 50, wy: 7, turn: 9 },
];

export type { FloatingItem } from "./types";

export type FloatingBackgroundProps<T> = {
  /** What floats. Each item needs a unique id. */
  items: FloatingItem<T>[];
  /** Right-click, press-and-hold, or Enter on a focused item. On phones and tablets, a tap. */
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
 * A layer of things floating behind the page's text. Fills whatever box you put it in.
 *
 * With a mouse you can grab, throw and inspect them, simulated with 2D physics;
 * walls sit on the box's edges. On phones and tablets they drift by themselves
 * (plain CSS) and a tap opens them: grabbing would stop a finger from scrolling
 * the page, and leaving the physics engine out saves download and battery.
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

  // The phone's items get the first spots.
  const spotOrder = [...items].sort((a, b) => Number(a.onPhones === false) - Number(b.onPhones === false));
  const spotOf = (item: FloatingItem<T>) => {
    const { x, y, wx, wy, turn } = SPOTS[spotOrder.indexOf(item) % SPOTS.length];
    return { "--x": `${x}%`, "--y": `${y}%`, "--wx": `${wx}%`, "--wy": `${wy}%`, "--turn": `${turn}deg` };
  };

  const itemsKey = items.map((item) => item.id).join("|");
  const physicsKey = JSON.stringify(physics ?? {});

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const touch = window.matchMedia(TOUCH_SCREEN);
    let cancelled = false;

    const stop = () => {
      controller.current?.destroy();
      controller.current = null;
    };
    const start = async () => {
      // Loaded on demand so the physics engine never runs on the server or blocks first paint.
      // It also waits (briefly) for the fonts, so the text that items start clear of has its final size.
      const fontsReady = Promise.race([document.fonts?.ready, new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS))]);
      const [mod] = await Promise.all([import("matter-js"), fontsReady]);
      if (cancelled || touch.matches || controller.current) return;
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
    };

    // A tablet can switch, for example when a mouse is plugged in.
    const sync = () => (touch.matches ? stop() : void start());
    sync();
    touch.addEventListener("change", sync);
    return () => {
      cancelled = true;
      touch.removeEventListener("change", sync);
      stop();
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
          data-desktop={item.onPhones === false ? "" : undefined}
          style={
            {
              "--size": item.size ?? 120,
              "--aspect": item.aspect ?? 1,
              "--i": index,
              ...spotOf(item),
            } as CSSProperties
          }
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
            // Without physics a tap opens it. With physics a click is a grab, so only the
            // keyboard counts (Enter / Space, where detail is 0).
            if (event.detail === 0 || !controller.current) onInspect?.(item);
          }}
        >
          <span className="floaty__inner">{renderItem(item)}</span>
        </button>
      ))}
    </div>
  );
}
