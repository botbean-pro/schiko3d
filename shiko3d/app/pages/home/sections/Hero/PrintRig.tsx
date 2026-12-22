import type { CSSProperties } from "react";
import { PrintHead } from "~/components/PrintHead/PrintHead";
import { PrintedText } from "~/components/PrintedText/PrintedText";

/** Nozzle temperatures shown while heating, rolling like a printer's display. Slows down near the target, like a real hot end. */
const HEAT_STEPS = [24, 71, 116, 151, 177, 194, 204, 209, 210];

/**
 * The printer that prints the hero title on a first visit: a bed under the
 * title, a gantry with the print head, a see-through preview of the title, and
 * a status line. Hidden unless <html data-boot> says the intro is running.
 */
export function PrintRig({ text }: { text: string }) {
  return (
    <div className="rig" aria-hidden="true">
      <PrintedText className="htitle rig__ghost" text={text} ghost />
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
          Heating nozzle{" "}
          <span className="rig__temp">
            <span className="rig__temp-roll" style={{ "--steps": HEAT_STEPS.length } as CSSProperties}>
              {HEAT_STEPS.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </span>
          </span>
          °C
        </span>
        <span className="rig__job" />
        <span className="rig__bar" />
      </span>
    </div>
  );
}
