/**
 * Makes "back" close whatever popup is open instead of leaving the page. On a
 * phone that's how people get out of things: the back button, or a swipe from
 * the screen's edge.
 *
 * Each open popup adds one step to the browser's history, for the same page.
 * Going back uses up the top step and closes the popup it belongs to. Closing
 * a popup any other way removes its step again.
 */

/** What's open, the top one last. */
const open: Array<{ close: () => void }> = [];
/** How many steps we've added to the history. */
let steps = 0;
/** The page they belong to, and the mark its own history entry already had (left over from a reload). */
let page = "";
let base = 0;
/** Set while we remove steps ourselves, so it isn't mistaken for the visitor going back. */
let removing = false;
let listening = false;

const mark = () => Number(window.history.state?.popup) || 0;

/** Call when a popup opens. Call what it returns once the popup has fully closed. */
export function closeOnBack(close: () => void) {
  if (!listening) {
    listening = true;
    // "capture" runs this before the router's own listener, which has no business with our steps.
    window.addEventListener("popstate", onPopState, { capture: true });
  }
  if (steps === 0) {
    // With "#shop" in the address, browsers jump there again whenever a step goes. It has done its job by now.
    const { hash, pathname, search } = window.location;
    if (hash) window.history.replaceState(window.history.state, "", pathname + search);
    page = window.location.href;
    base = mark();
  }
  const me = { close };
  open.push(me);
  if (steps < open.length) {
    steps++;
    window.history.pushState({ ...window.history.state, popup: base + steps }, "");
  }

  return () => {
    const at = open.indexOf(me);
    if (at < 0) return;
    open.splice(at, 1);
    const extra = steps - open.length;
    if (extra <= 0) return; // Closed by going back: its step is already gone.
    steps = open.length;
    // If a link was followed meanwhile, the visitor is somewhere else already: leave the history alone.
    if (mark() > base) {
      removing = true;
      window.history.go(-extra);
    }
  };
}

function onPopState(event: PopStateEvent) {
  if (removing) {
    removing = false;
    event.stopImmediatePropagation();
    return;
  }
  if (steps === 0) return;
  // To another page: the router's job, and nothing here should stay open.
  const left = window.location.href === page ? Math.max(0, mark() - base) : 0;
  if (window.location.href === page) event.stopImmediatePropagation();
  steps = left;
  for (const popup of open.slice(left).reverse()) popup.close();
}
