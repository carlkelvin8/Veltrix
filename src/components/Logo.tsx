import { useId } from "react";

type MarkProps = {
  size?: number;
  /** Colour of the "i" stem. Defaults to the surrounding text colour so it works on light and dark. */
  stem?: string;
  className?: string;
  title?: string;
};

/** IzipCore mark: a blue-to-purple "C" ring around an "i" with a glowing teal dot. */
export function Mark({ size = 32, stem = "currentColor", className, title }: MarkProps) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 96 96"
      width={size}
      height={size}
      className={className ? `mark ${className}` : "mark"}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={`${id}-ring`} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#3B7BFF" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#14B8A6" stopOpacity="0.45" />
          <stop offset="1" stopColor="#14B8A6" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Open ring: a circle of r=33 around (48,48), gap on the right */}
      <path
        className="mk-ring"
        d="M70.6 23.7 A33 33 0 1 0 70.6 72.3"
        pathLength={1}
        fill="none"
        stroke={`url(#${id}-ring)`}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <circle className="mk-glow" cx="48" cy="35.5" r="11" fill={`url(#${id}-glow)`} />
      <circle className="mk-dot" cx="48" cy="35.5" r="5.2" fill="#14B8A6" />
      <rect className="mk-stem" x="44" y="45" width="8" height="21.5" rx="4" fill={stem} />
    </svg>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="logo">
      <Mark size={size} />
      <span className="logo-word">
        <span className="logo-izip">Izip</span>
        <span className="logo-core">Core</span>
      </span>
    </span>
  );
}
