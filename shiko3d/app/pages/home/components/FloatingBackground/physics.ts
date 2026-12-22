import type MatterJS from "matter-js";
import type { FloatingItem } from "./types";

export type PhysicsSettings = {
  /** 0 = floating in space. 1 = normal gravity (things fall and pile up). */
  gravity: number;
  /** How bouncy collisions are, from 0 (thud) to 1 (superball). */
  bounciness: number;
  /** Air drag each frame. Higher = things slow down faster. */
  airFriction: number;
  /** In space, things never slow down below this speed, so they keep drifting. 0 lets them stop. */
  idleDrift: number;
  /** How fast things are moving when the page loads. */
  launchSpeed: number;
  /** Speed limit, so a hard throw can't push anything through a wall. */
  maxSpeed: number;
  /** Multiplies the speed of a throw when you let go. */
  throwBoost: number;
  /** How tightly a dragged item follows the pointer, 0 to 1. Lower = more elastic. */
  grabStiffness: number;
  /** Press and hold this long (ms) without moving to open details. */
  longPressMs: number;
  /** A quick tap makes the item hop. */
  tapHop: boolean;
  /** Swiping the mouse quickly through an item nudges it along. Slow moves don't, so grabbing still works. */
  brush: boolean;
};

export const defaultPhysics: PhysicsSettings = {
  gravity: 0,
  bounciness: 0.55,
  airFriction: 0.02,
  idleDrift: 0.45,
  launchSpeed: 2.4,
  maxSpeed: 34,
  throwBoost: 1,
  grabStiffness: 0.2,
  longPressMs: 450,
  tapHop: true,
  brush: true,
};

/** The bits of a pointer event the world needs. React's PointerEvent fits. */
type PointerLike = {
  pointerId: number;
  clientX: number;
  clientY: number;
  button: number;
  preventDefault(): void;
};

export type WorldOptions<T> = {
  container: HTMLElement;
  items: FloatingItem<T>[];
  elements: Map<string, HTMLElement>;
  /** Elements that items bounce off. */
  obstacles: HTMLElement[];
  /** Elements items don't start behind, but can float behind freely (like the big title). */
  keepClear: HTMLElement[];
  settings: PhysicsSettings;
  onInspect: (item: FloatingItem<T>) => void;
  reducedMotion: boolean;
};

export type WorldController = {
  pointerDown(id: string, event: PointerLike): void;
  pointerMove(event: PointerLike): void;
  pointerUp(event: PointerLike): void;
  pointerCancel(event: PointerLike): void;
  contextMenu(id: string): void;
  destroy(): void;
};

type Entry<T> = { item: FloatingItem<T>; el: HTMLElement; body: MatterJS.Body; w: number; h: number };
type Rect = { left: number; top: number; right: number; bottom: number };
type Drag = {
  id: string;
  pointerId: number;
  constraint: MatterJS.Constraint;
  startX: number;
  startY: number;
  startTime: number;
  moved: boolean;
  timer: number;
};

const STEP = 1000 / 60;
const WALL = 1000;
const LONG = 40000;
const MOVE_TOLERANCE = 8;
/** Mouse speed (px per ms) a pass needs before it counts as a swipe that nudges things. */
const BRUSH_SPEED = 0.7;
/** How much of the swipe's speed an item picks up. */
const BRUSH_PUSH = 0.3;
/** An item can't be nudged again for this long (ms), so one swipe gives one push. */
const BRUSH_COOLDOWN = 220;
/** Top speed (px per step) a nudge can give. */
const BRUSH_MAX = 11;
/** Spin limit (radians per step). */
const MAX_SPIN = 0.2;

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (v: number, min: number, max: number) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, v)));
const overlapArea = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

/**
 * Builds the physics world and keeps the DOM in sync with it. Items are real
 * DOM elements (so they can hold any HTML and stay accessible); every frame
 * their CSS transform is set from their body's position and angle.
 */
export function createWorld<T>(M: typeof MatterJS, o: WorldOptions<T>): WorldController {
  const { Engine, Bodies, Body, Composite, Constraint, Query } = M;
  const s = o.settings;
  const engine = Engine.create();
  engine.gravity.y = s.gravity;
  const world = engine.world;

  let width = o.container.clientWidth;
  let height = o.container.clientHeight;

  // Walls: long, thick and just outside the edges, so resizing only moves them.
  const walls = {
    top: Bodies.rectangle(0, 0, LONG, WALL, { isStatic: true }),
    bottom: Bodies.rectangle(0, 0, LONG, WALL, { isStatic: true }),
    left: Bodies.rectangle(0, 0, WALL, LONG, { isStatic: true }),
    right: Bodies.rectangle(0, 0, WALL, LONG, { isStatic: true }),
  };
  const placeWalls = () => {
    Body.setPosition(walls.top, { x: width / 2, y: -WALL / 2 });
    Body.setPosition(walls.bottom, { x: width / 2, y: height + WALL / 2 });
    Body.setPosition(walls.left, { x: -WALL / 2, y: height / 2 });
    Body.setPosition(walls.right, { x: width + WALL / 2, y: height / 2 });
  };
  placeWalls();
  Composite.add(world, Object.values(walls));

  // Obstacles: static rounded boxes where the given elements are.
  let obstacleBodies: MatterJS.Body[] = [];
  const rectsOf = (elements: HTMLElement[]): Rect[] => {
    const c = o.container.getBoundingClientRect();
    return elements
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)
      .map((r) => ({ left: r.left - c.left, top: r.top - c.top, right: r.right - c.left, bottom: r.bottom - c.top }));
  };
  const buildObstacles = () => {
    Composite.remove(world, obstacleBodies);
    obstacleBodies = rectsOf(o.obstacles).map((r) => {
      const w = r.right - r.left;
      const h = r.bottom - r.top;
      return Bodies.rectangle(r.left + w / 2, r.top + h / 2, w, h, {
        isStatic: true,
        chamfer: { radius: Math.min(w, h) * 0.3 },
      });
    });
    Composite.add(world, obstacleBodies);
  };
  buildObstacles();

  // Items: spawn each one somewhere free, so they don't start inside each other, an obstacle or the title.
  // When the screen is too full for that, take the spot that covers the least, and the title least of all.
  const blocked = rectsOf([...o.obstacles, ...o.keepClear]).map((rect) => ({ rect, weight: 4 }));
  const spawnPoint = (w: number, h: number) => {
    let best = { x: width / 2, y: height / 2, cost: Infinity };
    for (let attempt = 0; attempt < 120 && best.cost > 0; attempt++) {
      const x = rand(w / 2, Math.max(w / 2, width - w / 2));
      const y = rand(h / 2, Math.max(h / 2, height - h / 2));
      const rect = { left: x - w / 2 - 10, top: y - h / 2 - 10, right: x + w / 2 + 10, bottom: y + h / 2 + 10 };
      const cost = blocked.reduce((sum, b) => sum + overlapArea(b.rect, rect) * b.weight, 0);
      if (cost < best.cost) best = { x, y, cost };
    }
    blocked.push({
      rect: { left: best.x - w / 2 - 10, top: best.y - h / 2 - 10, right: best.x + w / 2 + 10, bottom: best.y + h / 2 + 10 },
      weight: 1,
    });
    return best;
  };

  const sized = o.items.flatMap((item) => {
    const el = o.elements.get(item.id);
    return el ? [{ item, el, w: el.offsetWidth, h: el.offsetHeight }] : [];
  });
  // Biggest first: they're the hardest to fit once the screen fills up.
  const spots = new Map(
    [...sized].sort((a, b) => b.w * b.h - a.w * a.h).map((s) => [s.item.id, spawnPoint(s.w, s.h)] as const),
  );

  const entries: Entry<T>[] = [];
  for (const { item, el, w, h } of sized) {
    const { x, y } = spots.get(item.id)!;
    const options = {
      restitution: s.bounciness,
      frictionAir: s.airFriction,
      friction: 0.04,
      frictionStatic: 0.2,
      density: 0.0015,
      label: item.id,
    };
    const body =
      item.shape === "circle"
        ? Bodies.circle(x, y, w / 2, options)
        : Bodies.rectangle(x, y, w, h, { ...options, chamfer: { radius: Math.min(w, h) * 0.28 } });
    Body.setAngle(body, rand(-0.35, 0.35));
    if (!o.reducedMotion) {
      const direction = rand(0, Math.PI * 2);
      Body.setVelocity(body, { x: Math.cos(direction) * s.launchSpeed, y: Math.sin(direction) * s.launchSpeed });
      Body.setAngularVelocity(body, rand(-0.02, 0.02));
    }
    entries.push({ item, el, body, w, h });
  }
  Composite.add(
    world,
    entries.map((e) => e.body),
  );
  const byId = new Map(entries.map((e) => [e.item.id, e]));

  const sync = () => {
    for (const e of entries) {
      const { x, y } = e.body.position;
      e.el.style.transform = `translate3d(${x - e.w / 2}px, ${y - e.h / 2}px, 0) rotate(${e.body.angle}rad)`;
    }
  };

  let drag: Drag | null = null;

  // Keeps things drifting in space and stops runaway speeds.
  const drift = s.gravity === 0 && !o.reducedMotion ? s.idleDrift : 0;
  const beforeStep = () => {
    for (const e of entries) {
      if (drag?.id === e.item.id) continue;
      const b = e.body;
      const speed = Math.hypot(b.velocity.x, b.velocity.y);
      if (speed > s.maxSpeed) {
        Body.setVelocity(b, { x: (b.velocity.x / speed) * s.maxSpeed, y: (b.velocity.y / speed) * s.maxSpeed });
      } else if (drift > 0 && speed < drift) {
        if (speed < 0.02) {
          const a = rand(0, Math.PI * 2);
          Body.setVelocity(b, { x: Math.cos(a) * 0.05, y: Math.sin(a) * 0.05 });
        } else {
          const k = Math.min(drift / speed, 1.03);
          Body.setVelocity(b, { x: b.velocity.x * k, y: b.velocity.y * k });
        }
      }
      if (Math.abs(b.angularVelocity) > MAX_SPIN) Body.setAngularVelocity(b, Math.sign(b.angularVelocity) * MAX_SPIN);
    }
  };

  // Fixed-step loop: the simulation runs at the same speed on 60 Hz and 144 Hz screens.
  let raf = 0;
  let last = 0;
  let acc = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (!last) last = now;
    acc += Math.min(now - last, 100);
    last = now;
    let steps = 0;
    while (acc >= STEP && steps < 4) {
      beforeStep();
      Engine.update(engine, STEP);
      acc -= STEP;
      steps++;
    }
    if (steps === 4) acc = 0;
    sync();
  };
  const start = () => {
    if (raf) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  // Only simulate while the hero is on screen.
  const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
  visibility.observe(o.container);

  // Follow size changes: move walls, rebuild obstacles, rescale items, pull everything back inside.
  const resize = new ResizeObserver(() => {
    width = o.container.clientWidth;
    height = o.container.clientHeight;
    placeWalls();
    buildObstacles();
    for (const e of entries) {
      const w = e.el.offsetWidth;
      const h = e.el.offsetHeight;
      if (w && h && (w !== e.w || h !== e.h)) {
        Body.scale(e.body, w / e.w, h / e.h);
        e.w = w;
        e.h = h;
      }
      const x = clamp(e.body.position.x, e.w / 2, width - e.w / 2);
      const y = clamp(e.body.position.y, e.h / 2, height - e.h / 2);
      if (x !== e.body.position.x || y !== e.body.position.y) Body.setPosition(e.body, { x, y });
    }
  });
  resize.observe(o.container);
  o.obstacles.forEach((el) => resize.observe(el));

  // Brushing: a quick mouse swipe through an item gives it a push in the same direction.
  // Slow moves don't, so reaching for something to grab never knocks it away.
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, t: -1 };
  const lastNudge = new Map<MatterJS.Body, number>();
  const bodies = entries.map((e) => e.body);
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const c = o.container.getBoundingClientRect();
    const x = event.clientX - c.left;
    const y = event.clientY - c.top;
    const dt = event.timeStamp - pointer.t;
    const fresh = pointer.t >= 0 && dt > 0 && dt < 80;
    // Smoothed a little, so one jumpy event can't fling anything.
    pointer.vx = fresh ? pointer.vx * 0.4 + ((x - pointer.x) / dt) * 0.6 : 0;
    pointer.vy = fresh ? pointer.vy * 0.4 + ((y - pointer.y) / dt) * 0.6 : 0;
    const from = { x: pointer.x, y: pointer.y };
    pointer.x = x;
    pointer.y = y;
    pointer.t = event.timeStamp;

    const speed = Math.hypot(pointer.vx, pointer.vy);
    if (!fresh || !raf || drag || speed < BRUSH_SPEED) return;
    if (x < 0 || y < 0 || x > width || y > height) return;
    if (from.x === x && from.y === y) return;

    const now = performance.now();
    const scale = Math.min(1, BRUSH_MAX / (speed * STEP * BRUSH_PUSH));
    for (const hit of Query.ray(bodies, from, { x, y }, 14)) {
      const b = hit.bodyA;
      if ((lastNudge.get(b) ?? -Infinity) > now - BRUSH_COOLDOWN) continue;
      lastNudge.set(b, now);
      const push = { x: pointer.vx * STEP * BRUSH_PUSH * scale, y: pointer.vy * STEP * BRUSH_PUSH * scale };
      Body.setVelocity(b, { x: b.velocity.x * 0.35 + push.x, y: b.velocity.y * 0.35 + push.y });
      // Hit off-centre, it spins a little, like flicking the corner of a card.
      const e = byId.get(b.label);
      const size = e ? Math.max(e.w, e.h) : 100;
      const torque = ((x - b.position.x) * push.y - (y - b.position.y) * push.x) / (size * size);
      Body.setAngularVelocity(b, Math.max(-MAX_SPIN, Math.min(MAX_SPIN, b.angularVelocity + torque * 0.6)));
    }
  };
  if (s.brush && !o.reducedMotion) window.addEventListener("pointermove", onPointerMove, { passive: true });

  sync();
  entries.forEach((e) => (e.el.dataset.ready = ""));
  start();

  // Dragging: a springy constraint pulls the grabbed point toward the pointer.
  const toLocal = (event: PointerLike) => {
    const c = o.container.getBoundingClientRect();
    return { x: event.clientX - c.left, y: event.clientY - c.top };
  };

  const release = (allowTap: boolean) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    window.clearTimeout(d.timer);
    Composite.remove(world, d.constraint);
    const e = byId.get(d.id);
    if (!e) return;
    delete e.el.dataset.dragging;
    if (e.el.hasPointerCapture(d.pointerId)) e.el.releasePointerCapture(d.pointerId);
    const b = e.body;
    if (allowTap && s.tapHop && !d.moved && performance.now() - d.startTime < 300) {
      Body.setVelocity(b, { x: rand(-1.8, 1.8), y: -4.5 });
      Body.setAngularVelocity(b, rand(-0.1, 0.1));
    } else {
      Body.setVelocity(b, { x: b.velocity.x * s.throwBoost, y: b.velocity.y * s.throwBoost });
    }
  };

  return {
    pointerDown(id, event) {
      if (event.button !== 0 || drag) return;
      const e = byId.get(id);
      if (!e) return;
      event.preventDefault();
      e.el.setPointerCapture(event.pointerId);
      const p = toLocal(event);
      const constraint = Constraint.create({
        pointA: p,
        bodyB: e.body,
        pointB: { x: p.x - e.body.position.x, y: p.y - e.body.position.y },
        length: 0.01,
        stiffness: s.grabStiffness,
        // Damped, so a held item follows the pointer without wobbling around it.
        damping: 0.22,
      });
      Composite.add(world, constraint);
      e.el.dataset.dragging = "";
      drag = {
        id,
        pointerId: event.pointerId,
        constraint,
        startX: event.clientX,
        startY: event.clientY,
        startTime: performance.now(),
        moved: false,
        timer: window.setTimeout(() => {
          if (drag?.id === id && !drag.moved) {
            release(false);
            o.onInspect(e.item);
          }
        }, s.longPressMs),
      };
    },
    pointerMove(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      drag.constraint.pointA = toLocal(event);
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > MOVE_TOLERANCE) {
        drag.moved = true;
        window.clearTimeout(drag.timer);
      }
    },
    pointerUp(event) {
      if (drag && event.pointerId === drag.pointerId) release(true);
    },
    pointerCancel(event) {
      if (drag && event.pointerId === drag.pointerId) release(false);
    },
    contextMenu(id) {
      release(false);
      const e = byId.get(id);
      if (e) o.onInspect(e.item);
    },
    destroy() {
      stop();
      if (drag) window.clearTimeout(drag.timer);
      drag = null;
      visibility.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      Composite.clear(world, false, true);
      Engine.clear(engine);
      for (const e of entries) {
        delete e.el.dataset.ready;
        delete e.el.dataset.dragging;
        e.el.style.transform = "";
      }
    },
  };
}
