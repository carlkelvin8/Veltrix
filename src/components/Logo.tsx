type MarkProps = {
  size?: number;
  outer?: string;
  inner?: string;
  className?: string;
  title?: string;
};

export function Mark({ size = 32, outer = "currentColor", inner = "currentColor", className, title }: MarkProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d="M12 18 L48 82 L84 18" fill="none" stroke={outer} strokeWidth="6" strokeLinejoin="miter" />
      <path d="M34 18 L48 43 L62 18" fill="none" stroke={inner} strokeWidth="6" strokeLinejoin="miter" />
      <circle cx="48" cy="62" r="4.5" fill={inner} />
    </svg>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="logo">
      <Mark size={size} />
      <span className="logo-word">VELTRIX</span>
    </span>
  );
}
