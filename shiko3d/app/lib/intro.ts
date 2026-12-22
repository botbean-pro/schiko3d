/**
 * The first-visit intro: the hero title gets 3D printed in place, then the rest
 * of the page appears around it. The steps are written on <html data-boot="...">:
 *
 *   heat  -> the printer homes and heats up (pure CSS, so it runs before any JS loads)
 *   print -> the nozzle lays the title down layer by layer (printIntro.ts)
 *   lift  -> the printer clears away and the rest of the hero pops in
 *   done  -> normal page
 *
 * No data-boot at all means no intro (repeat visits, other pages, reduced motion).
 */

/** sessionStorage key, set once the intro has played in this tab so reloads skip it. */
export const INTRO_KEY = "shiko3d-intro";

/** Longest the page can stay in the intro, whatever goes wrong (ms). */
export const INTRO_SAFETY_MS = 9000;

/**
 * Runs in <head> before the first paint. Turns the intro on only for the first
 * visit to the home page in this tab, without a #section link, and not for
 * people who prefer less motion. BASE_URL is where the home page is: "/", or
 * the repo's folder on GitHub Pages.
 */
export const introScript = `(function(){try{var d=document.documentElement;if(location.pathname!==${JSON.stringify(
  import.meta.env.BASE_URL,
)}||location.hash||sessionStorage.getItem(${JSON.stringify(
  INTRO_KEY,
)})||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.dataset.boot="heat";setTimeout(function(){d.dataset.boot="done"},${INTRO_SAFETY_MS})}catch(e){}})();`;
