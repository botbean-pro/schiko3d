/**
 * The first-visit intro: the hero title gets 3D printed in place, then the rest
 * of the page appears around it. The steps are written on <html data-boot="...">:
 *
 *   heat  -> the printer homes and heats up, until the title's font is here
 *   print -> the nozzle lays the title down layer by layer
 *   lift  -> the printer clears away and the rest of the hero pops in
 *   done  -> normal page
 *
 * No data-boot at all means no intro (repeat visits, other pages, reduced
 * motion). A tap, click, key or scroll skips to the end (data-quick).
 *
 * This is a loading animation, so it can't wait for the page's own code: the
 * script below is part of the HTML and only switches the steps. Everything you
 * see is CSS (PrintIntro.css), which stays smooth while the code loads.
 */

/** How long each step takes (ms). "heat" is the least it takes: a slow font makes it longer. */
export const INTRO_MS = { heat: 860, print: 1200, lift: 950 };

/** After a skip, only the reveal is left (ms). */
const QUICK_LIFT_MS = 550;

/** Not ready to print by now (ms since the visitor opened the page)? Then they've waited enough: just show it. */
const LATE_MS = 5500;

/** sessionStorage key, set once the intro has started in this tab so reloads skip it. */
const INTRO_KEY = "shiko3d-intro";

/**
 * Goes in <head> after the stylesheets: browsers run it once those are in, which
 * is before the first paint. BASE_URL is where the home page is: "/", or the
 * repo's folder on GitHub Pages.
 */
export const introScript = `(function () {
  var root = document.documentElement, key = ${JSON.stringify(INTRO_KEY)};
  try {
    if (location.pathname !== ${JSON.stringify(import.meta.env.BASE_URL)} || location.hash || sessionStorage.getItem(key) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sessionStorage.setItem(key, "1");
  } catch (e) { return; }

  var timers = [], skips = ["pointerdown", "touchstart", "wheel", "keydown"];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function step(name) { root.dataset.boot = name; }
  function waiting() { return root.dataset.boot === "heat" || root.dataset.boot === "print"; }
  function end() {
    skips.forEach(function (type) { removeEventListener(type, skip, true); });
    step("done");
  }
  function lift(quick) {
    timers.forEach(clearTimeout);
    if (quick) root.dataset.quick = "";
    step("lift");
    later(end, quick ? ${QUICK_LIFT_MS} : ${INTRO_MS.lift});
  }
  function swallow(event) { event.preventDefault(); event.stopPropagation(); }
  function skip() {
    if (!waiting()) return;
    lift(true);
    // The page appears under the finger before it lifts. That tap was only meant to skip, so it mustn't open anything.
    addEventListener("click", swallow, { capture: true, once: true });
    later(function () { removeEventListener("click", swallow, true); }, 400);
  }
  function print() {
    if (root.dataset.boot !== "heat") return;
    if (performance.now() > ${LATE_MS}) return lift(true);
    step("print");
    later(function () { lift(false); }, ${INTRO_MS.print});
  }

  step("heat");
  skips.forEach(function (type) { addEventListener(type, skip, { capture: true, passive: true }); });
  later(skip, ${LATE_MS + 500});
  // The heating starts with the first frame, so count from there.
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      var heated = new Promise(function (resolve) { later(resolve, ${INTRO_MS.heat}); });
      Promise.all([heated, document.fonts.load('1em "Bagel Fat One"')]).then(print, print);
    });
  });
})();`;
