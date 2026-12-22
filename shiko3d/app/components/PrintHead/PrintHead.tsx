import "./PrintHead.css";

/**
 * A 3D printer's print head: carriage with its cooling fan, heat block and
 * nozzle. The nozzle tip is the bottom centre. Size it with width; it keeps
 * its shape. Add `spinning` to turn the fan.
 */
export function PrintHead({ className, spinning = false }: { className?: string; spinning?: boolean }) {
  return (
    <span className={`phead${spinning ? " phead--spinning" : ""}${className ? ` ${className}` : ""}`} aria-hidden="true">
      <svg className="phead__body" viewBox="0 0 64 74" focusable="false">
        <rect x="28" y="38" width="8" height="8" fill="var(--c-navy)" />
        <rect x="5" y="4" width="54" height="36" rx="11" fill="var(--c-white)" stroke="var(--c-navy)" strokeWidth="4.5" />
        <circle cx="32" cy="22" r="10.5" fill="var(--c-sky-soft)" stroke="var(--c-navy)" strokeWidth="3.5" />
        <rect x="21" y="44" width="22" height="13" rx="3.5" fill="var(--c-navy)" />
        <path d="M25 56h14l-4.5 13h-5z" fill="var(--c-navy)" />
        <rect x="29.5" y="68" width="5" height="6" rx="1.5" fill="var(--c-navy)" />
      </svg>
      {/* The fan is a picture of its own, so it can spin without the rest being redrawn. */}
      <svg className="phead__fan" viewBox="0 0 64 74" focusable="false">
        <path
          d="M32 22V14.6M32 22l6.4 3.7M32 22l-6.4 3.7"
          stroke="var(--c-navy)"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="32" cy="22" r="2.6" fill="var(--c-navy)" />
      </svg>
    </span>
  );
}
