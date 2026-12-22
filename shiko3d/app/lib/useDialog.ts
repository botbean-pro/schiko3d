import { useEffect, useState } from "react";
import type { RefObject, SyntheticEvent } from "react";
import { prefersReducedMotion } from "~/lib/scroll";

/** Longest a closing animation may run before the dialog closes anyway (ms). */
const CLOSE_FALLBACK_MS = 700;

/** Where focus goes back to when each dialog closes. */
const returnFocus = new WeakMap<HTMLDialogElement, HTMLElement>();

/**
 * Opens and closes a modal <dialog> from `open`, and lets it animate out
 * before it really closes.
 *
 * While closing, the dialog has a `data-closing` attribute: style that state
 * with transitions (e.g. `.popup[data-closing] { opacity: 0 }`) and the dialog
 * closes once they finish. Opening can be animated with `@starting-style`.
 *
 * Returns:
 * - `shown`: true from opening until it has fully closed, so its contents can
 *   stay on screen while they animate out.
 * - `onCancel`: pass to the dialog's onCancel, so Escape animates too.
 */
export function useDialog(ref: RefObject<HTMLDialogElement | null>, open: boolean, onClose: () => void) {
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open) {
      delete dialog.dataset.closing;
      if (!dialog.open) {
        // Opened from a popup that's on its way out (like "View cart"): hand focus back to
        // whatever opened that one, since the button that opened this one is about to go.
        const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const leaving = active?.closest<HTMLDialogElement>("dialog[data-closing]");
        const back = (leaving && returnFocus.get(leaving)) || active;
        if (back) returnFocus.set(dialog, back);
        dialog.showModal();
      }
      return;
    }

    if (!dialog.open) {
      setShown(false);
      return;
    }

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      dialog.close();
      delete dialog.dataset.closing;
      // The browser puts focus back itself, unless the element it remembered is gone.
      const back = returnFocus.get(dialog);
      const lost = document.activeElement === document.body || dialog.contains(document.activeElement);
      if (back?.isConnected && lost) back.focus({ preventScroll: true });
      setShown(false);
    };
    const timer = window.setTimeout(finish, CLOSE_FALLBACK_MS);

    dialog.dataset.closing = "";
    if (prefersReducedMotion()) {
      finish();
    } else {
      // Reading the animations also applies the closing styles, which starts their transitions.
      const closing = dialog
        .getAnimations({ subtree: true })
        .filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime ?? Infinity)));
      Promise.allSettled(closing.map((a) => a.finished)).then(finish);
    }

    return () => {
      // Opened again before it finished closing: it just stays open.
      done = true;
      window.clearTimeout(timer);
    };
  }, [open, ref]);

  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    // A dialog inside this one (like the photo viewer) handles its own Escape.
    if (event.target !== event.currentTarget) return;
    // Hold the dialog open so it can animate out. Browsers may refuse (repeated Escape
    // presses without a click in between), and then it closes at once, which is fine too.
    if (!prefersReducedMotion()) event.preventDefault();
    onClose();
  };

  return { shown, onCancel };
}
