import { prefersReducedMotion } from "./scroll";

/**
 * A small copy of the product photo hops from where it was added into the
 * cart button, which then gives a little catch wiggle. It's shown as a popover
 * (the browser's top layer), so it also flies out of an open product popup.
 */
export function flyToCart(from: Element | null | undefined, image?: string) {
  if (typeof document === "undefined") return;
  const target = document.querySelector<HTMLElement>(".cartbtn");
  if (!target) return;
  const a = from?.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a || a.width === 0 || b.width === 0 || prefersReducedMotion()) return catchWiggle(target);

  const size = Math.round(Math.min(112, Math.max(56, Math.min(a.width, a.height) * 0.45)));
  const left = a.left + a.width / 2 - size / 2;
  const top = a.top + a.height / 2 - size / 2;
  const dx = b.left + b.width / 2 - (left + size / 2);
  const dy = b.top + b.height / 2 - (top + size / 2);

  const flyer = document.createElement("div");
  flyer.className = image ? "flyer" : "flyer flyer--blank";
  flyer.setAttribute("aria-hidden", "true");
  flyer.style.cssText = `left:${left}px;top:${top}px;width:${size}px;height:${size}px`;
  if (image) {
    const img = document.createElement("img");
    img.src = image;
    img.alt = "";
    flyer.append(img);
  }
  document.body.append(flyer);
  if ("showPopover" in flyer) {
    flyer.popover = "manual";
    try {
      flyer.showPopover();
    } catch {
      // Not shown in the top layer: it still flies, just under any open popup.
    }
  }

  // A throw: up and over in an arc, shrinking as it drops into the cart.
  // The cart sits at the top of the screen, so the arc is kept low enough to stay on screen.
  const steps = 24;
  const highest = (lift: number) =>
    Math.min(...Array.from({ length: steps + 1 }, (_, i) => dy * (i / steps) - lift * 4 * (i / steps) * (1 - i / steps)));
  let arc = Math.max(90, Math.abs(dx) * 0.18 + Math.abs(dy) * 0.3);
  while (arc > 10 && top + size / 2 + highest(arc) < size * 0.4 + 8) arc *= 0.85;
  const endScale = 22 / size;
  const frames = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const x = dx * t;
    const y = dy * t - arc * 4 * t * (1 - t);
    const scale = t < 0.12 ? 0.7 + (t / 0.12) * 0.35 : 1.05 + (endScale - 1.05) * ((t - 0.12) / 0.88) ** 1.6;
    return {
      transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(24 * t).toFixed(1)}deg) scale(${scale.toFixed(3)})`,
      opacity: t > 0.9 ? (1 - t) / 0.1 : 1,
    };
  });
  const flight = flyer.animate(frames, { duration: 760, easing: "cubic-bezier(0.35, 0, 0.65, 1)" });
  flight.onfinish = () => {
    flyer.remove();
    catchWiggle(target);
  };
  flight.oncancel = () => flyer.remove();
}

function catchWiggle(target: HTMLElement) {
  target.classList.remove("cartbtn--catch");
  // Reading layout restarts the animation if it's already running.
  void target.offsetWidth;
  target.classList.add("cartbtn--catch");
  window.setTimeout(() => target.classList.remove("cartbtn--catch"), 650);
}
