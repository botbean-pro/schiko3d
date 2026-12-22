import type { CSSProperties, ElementType } from "react";
import "./PrintedText.css";

/** Per-letter tilt (degrees) and bounce (em). The pattern repeats for longer text. */
const TILT = [-7, 5, -4, 6, -5, 3, 0, -6, 7, -3];
const LIFT = [0.03, -0.04, 0.02, -0.03, 0.04, -0.02, 0, 0.03, -0.04, 0.02];

export type PrintedTextProps = {
  text: string;
  /** Which element to render. Default "span". Use h1 / h2 for headings. */
  as?: ElementType;
  id?: string;
  className?: string;
  /** How wobbly the letters sit: 0 = straight, 1 = the hero's full wobble. Default 1. */
  wobble?: number;
  /** Letters drop in one by one when it first appears. */
  drop?: boolean;
  /** A see-through outline copy, used as the slicer preview while the hero title prints. */
  ghost?: boolean;
};

/**
 * Chunky lettering that looks like a 3D print: white faces with print-layer
 * lines, a dark blue outline and an extruded edge. Size it with font-size.
 */
export function PrintedText({ text, as: Tag = "span", id, className, wobble = 1, drop = false, ghost = false }: PrintedTextProps) {
  let letterIndex = 0;
  const classes = ["printed", drop && "printed--drop", ghost && "printed--ghost", className].filter(Boolean).join(" ");
  return (
    <Tag id={id} className={classes} aria-label={ghost ? undefined : text} aria-hidden={ghost || undefined}>
      {text.split(" ").map((word, w) => (
        <span key={w} className="printed__word" aria-hidden="true">
          {Array.from(word).map((ch) => {
            const i = letterIndex++;
            return (
              <span
                key={i}
                className="printed__ch"
                data-ch={ch}
                style={
                  {
                    "--i": i,
                    "--tilt": `${TILT[i % TILT.length] * wobble}deg`,
                    "--lift": `${LIFT[i % LIFT.length] * wobble}em`,
                  } as CSSProperties
                }
              >
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
