// Decorative "sticker" badges used in the scroll scenes.

function starPath(points: number, outer: number, inner: number, c = 60) {
  const d: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    d.push(`${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${d.join("L")}Z`;
}

const STAR = starPath(18, 56, 50);

/** Spiky sticker with two short lines of text. */
export function StarBadge({ lines, className }: { lines: [string, string]; className?: string }) {
  return (
    <div className={`badge-sticker ${className ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="badge-ring">
        <path d={STAR} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span className="badge-text">
        {lines[0]}
        <br />
        {lines[1]}
      </span>
    </div>
  );
}

/** Circle sticker with an orbiting dot. */
export function OrbitBadge({ lines, className }: { lines: [string, string]; className?: string }) {
  return (
    <div className={`badge-sticker badge-orbit ${className ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="badge-ring">
        <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="60" cy="8" r="4" fill="currentColor" />
      </svg>
      <span className="badge-text">
        {lines[0]}
        <br />
        {lines[1]}
      </span>
    </div>
  );
}

/** Circular call-to-action with text running around the edge. Rendered inside a link. */
export function RingText({ text }: { text: string }) {
  return (
    <svg viewBox="0 0 200 200" className="ring-text" aria-hidden="true">
      <defs>
        <path id="ring-path" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1 -156 0" />
      </defs>
      <text>
        <textPath href="#ring-path" startOffset="0" textLength="486" lengthAdjust="spacing">{text}</textPath>
      </text>
    </svg>
  );
}
