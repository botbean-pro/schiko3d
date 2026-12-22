import { INTRO_KEY } from "~/lib/intro";

/** Longest it waits for the heating animation (homing + temperature) to play out (ms). */
const HEAT_WAIT_MS = 2200;
/** Longest it waits for the title font, so the letters print in the right shape (ms). */
const FONT_WAIT_MS = 2500;
/** If the page only got going this late, skip the print and go straight to the reveal (ms). */
const LATE_MS = 4500;
/** Time per layer, and the shortest / longest the whole print may take (ms). */
const LAYER_MS = 95;
const PRINT_MIN_MS = 1150;
const PRINT_MAX_MS = 2000;
/** How long the printer takes to clear away (ms). */
const LIFT_MS = 950;
const LIFT_QUICK_MS = 550;

type Phase = "heat" | "print" | "lift" | "done";

let started = false;

/**
 * Prints the hero title layer by layer on a first visit (see lib/intro.ts).
 * Does nothing unless the head script switched the intro on. Any click, key
 * or scroll skips straight to the end.
 */
export function startPrintIntro() {
  const root = document.documentElement;
  if (started || root.dataset.boot !== "heat") return;
  started = true;
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // Storage blocked: the intro may play again next time, which is fine.
  }

  const wrap = document.querySelector<HTMLElement>(".hero__print");
  const foundTitle = wrap?.querySelector<HTMLElement>("#hero-title");
  const foundRig = wrap?.querySelector<HTMLElement>(".rig");
  const foundJob = foundRig?.querySelector<HTMLElement>(".rig__job");
  if (!foundTitle || !foundRig || !foundJob) {
    root.dataset.boot = "done";
    return;
  }
  const title: HTMLElement = foundTitle;
  const rig: HTMLElement = foundRig;
  const job: HTMLElement = foundJob;

  const phase = () => (root.dataset.boot ?? "done") as Phase;
  const timers: number[] = [];
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
  let raf = 0;

  // The print band (from the bed up to the top of the tallest letter), as fractions of the title box
  // measured from its bottom. Set in PrintIntro.css next to the bed, so the two always line up.
  const band = (name: string, fallback: number) => {
    const v = parseFloat(getComputedStyle(rig).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  };

  const skipEvents = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
  const skip = () => {
    if (phase() === "heat" || phase() === "print") lift(true);
  };
  const finish = () => {
    timers.forEach((t) => window.clearTimeout(t));
    cancelAnimationFrame(raf);
    skipEvents.forEach((type) => window.removeEventListener(type, skip, true));
    title.style.clipPath = "";
  };

  function lift(quick: boolean) {
    if (phase() === "lift" || phase() === "done") return;
    cancelAnimationFrame(raf);
    title.style.clipPath = "";
    rig.style.setProperty("--rig-p", "1");
    job.textContent = "Done";
    root.dataset.boot = "lift";
    if (!quick) {
      // Popped off the bed.
      title.animate(
        [
          { transform: "none" },
          { transform: "translateY(-0.03em) scale(1.045)", offset: 0.35 },
          { transform: "scale(0.992)", offset: 0.7 },
          { transform: "none" },
        ],
        { duration: 560, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
      );
    }
    later(() => {
      if (phase() === "lift") root.dataset.boot = "done";
      finish();
    }, quick ? LIFT_QUICK_MS : LIFT_MS);
  }

  function print() {
    if (phase() !== "heat") return;
    root.dataset.boot = "print";
    const bottom = band("--rig-bed", 0.1);
    const top = band("--rig-top", 0.98);
    const size = parseFloat(getComputedStyle(title).fontSize) || 100;
    // One layer per print line in the letters (they're 0.09em apart), within reason.
    const layers = Math.max(8, Math.min(28, Math.round(((top - bottom) * title.offsetHeight) / (size * 0.09))));
    const duration = Math.max(PRINT_MIN_MS, Math.min(PRINT_MAX_MS, layers * LAYER_MS));
    const thickness = (top - bottom) / layers;
    let start = -1;

    const frame = (now: number) => {
      // The safety net (or anything else) ended the intro: stop drawing.
      if (phase() !== "print") return finish();
      if (start < 0) start = now;
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      const exact = p * layers;
      const layer = Math.min(layers - 1, Math.floor(exact));
      const across = exact - layer;
      // The nozzle zig-zags: left to right, then right to left on the next layer.
      const forward = layer % 2 === 0;
      const x = 0.03 + 0.94 * (forward ? across : 1 - across);
      const laid = bottom + layer * thickness; // top of the finished layers
      const laying = laid + thickness; // top of the layer going down now
      const laidY = `${((1 - laid) * 100).toFixed(2)}%`;
      const layingY = `${((1 - laying) * 100).toFixed(2)}%`;
      const nozzle = `${(x * 100).toFixed(2)}%`;
      // Finished layers, plus the current layer up to where the nozzle has got to.
      title.style.clipPath = forward
        ? `polygon(-20% 130%, -20% ${layingY}, ${nozzle} ${layingY}, ${nozzle} ${laidY}, 120% ${laidY}, 120% 130%)`
        : `polygon(-20% 130%, -20% ${laidY}, ${nozzle} ${laidY}, ${nozzle} ${layingY}, 120% ${layingY}, 120% 130%)`;
      rig.style.setProperty("--rig-x", x.toFixed(4));
      rig.style.setProperty("--rig-z", laying.toFixed(4));
      rig.style.setProperty("--rig-p", p.toFixed(3));
      const label = `Printing layer ${layer + 1} of ${layers}`;
      if (job.textContent !== label) job.textContent = label;
      if (p < 1) raf = requestAnimationFrame(frame);
      else lift(false);
    };
    raf = requestAnimationFrame(frame);
  }

  skipEvents.forEach((type) => window.addEventListener(type, skip, { capture: true, passive: true }));

  const wait = (ms: number) => new Promise<void>((resolve) => later(resolve, ms));
  const fonts = document.fonts?.load ? document.fonts.load('1em "Bagel Fat One"').catch(() => []) : Promise.resolve([]);
  // The heating is CSS, and browsers start it whenever the page first gets a moment to draw,
  // so wait for it to really finish rather than guessing a time.
  const heating = Promise.all(
    Array.from(rig.querySelectorAll(".rig__track, .rig__gantry, .rig__temp-roll"))
      .flatMap((el) => el.getAnimations())
      .map((a) => a.finished.catch(() => {})),
  );
  Promise.all([Promise.race([fonts, wait(FONT_WAIT_MS)]), Promise.race([heating, wait(HEAT_WAIT_MS)])]).then(() => {
    if (phase() !== "heat") return;
    if (performance.now() > LATE_MS) lift(true);
    else print();
  });
}
