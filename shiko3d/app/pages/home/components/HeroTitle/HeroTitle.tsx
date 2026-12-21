import type { CSSProperties } from "react";
import "./HeroTitle.css";

/** Per-letter tilt (degrees) and bounce (em). The pattern repeats for longer names. */
const TILT = [-7, 5, -4, 6, -5, 3, 0, -6, 7, -3];
const LIFT = [0.03, -0.04, 0.02, -0.03, 0.04, -0.02, 0, 0.03, -0.04, 0.02];

/**
 * The big wobbly name. White letters with print-layer stripes and a dark blue
 * extruded edge, so it reads like a chunky 3D print.
 */
export function HeroTitle({ text, id, className }: { text: string; id?: string; className?: string }) {
  let letterIndex = 0;
  return (
    <h1 id={id} className={`htitle${className ? ` ${className}` : ""}`} aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span key={w} className="htitle__word" aria-hidden="true">
          {Array.from(word).map((ch) => {
            const i = letterIndex++;
            return (
              <span
                key={i}
                className="htitle__ch"
                data-ch={ch}
                style={
                  {
                    "--i": i,
                    "--tilt": `${TILT[i % TILT.length]}deg`,
                    "--lift": `${LIFT[i % LIFT.length]}em`,
                  } as CSSProperties
                }
              >
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
