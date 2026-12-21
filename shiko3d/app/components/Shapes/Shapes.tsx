import { blobPath, wavePath, type WaveOptions } from "~/lib/curves";

/** A wavy section edge. Color it with CSS `color`. */
export function Wave({ className, ...options }: WaveOptions & { className?: string }) {
  const height = options.height ?? 80;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${options.width ?? 1440} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={wavePath(options)} fill="currentColor" />
    </svg>
  );
}

/** A soft organic shape. Same seed, same shape. Color it with CSS `color`. */
export function Blob({ seed = 1, wobble, className }: { seed?: number; wobble?: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d={blobPath({ size: 100, seed, wobble })} fill="currentColor" />
    </svg>
  );
}
