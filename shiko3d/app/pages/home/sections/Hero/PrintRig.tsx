import type { CSSProperties } from "react";
import { INTRO_MS } from "~/lib/intro";
import { PrintHead } from "~/components/PrintHead/PrintHead";
import { PrintedText } from "~/components/PrintedText/PrintedText";

/** Nozzle temperatures shown while heating. Slows down near the target, like a real hot end. */
const HEAT_STEPS = [24, 71, 116, 151, 177, 194, 204, 209, 210];
/** How many layers the title is printed in. Odd, so the head ends on the far side. */
const LAYERS = 11;

/**
 * The printer that prints the hero title on a first visit: a bed under the
 * title, a gantry with the print head, a cover over what isn't printed yet, and
 * a status line. Hidden unless <html data-boot> says the intro is running (see
 * lib/intro.ts). All of its movement is in PrintIntro.css.
 */
export function PrintRig({ text }: { text: string }) {
  const outline = <PrintedText className="htitle rig__ghost" text={text} ghost />;
  const timing = { "--heat": `${INTRO_MS.heat}ms`, "--print": `${INTRO_MS.print}ms`, "--layers": LAYERS };
  return (
    <div className="rig" style={timing as CSSProperties} aria-hidden="true">
      <span className="rig__veil">
        <span className="rig__cover">{outline}</span>
        <span className="rig__row">
          <span className="rig__row-in">{outline}</span>
        </span>
      </span>
      <span className="rig__bed" />
      <span className="rig__gantry">
        <span className="rig__rail" />
        <span className="rig__track">
          <span className="rig__head">
            <PrintHead className="rig__head-svg" spinning />
            <span className="rig__glow" />
          </span>
        </span>
      </span>
      <span className="rig__status">
        <span className="rig__heat">
          Heating nozzle <Roll values={HEAT_STEPS} />
          °C
        </span>
        <span className="rig__job">
          Printing layer <Roll values={Array.from({ length: LAYERS }, (_, i) => i + 1)} /> of {LAYERS}
        </span>
        <span className="rig__bar" />
      </span>
    </div>
  );
}

/** A number that counts by rolling up like a printer's display: a column of values behind a one-line window. */
function Roll({ values }: { values: number[] }) {
  return (
    <span className="rig__roll">
      <span className="rig__strip" style={{ "--steps": values.length } as CSSProperties}>
        {values.map((value) => (
          <span key={value}>{value}</span>
        ))}
      </span>
    </span>
  );
}
