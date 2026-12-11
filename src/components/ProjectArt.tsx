import type { ProjectArt as Variant } from "@/data/projects";

const LINE = "rgba(255,255,255,0.16)";
const FAINT = "rgba(255,255,255,0.05)";
const SOFT = "rgba(255,255,255,0.22)";
const GOLD = "#FFFFFF";

/** Decorative illustration for a project. `id` must be unique on the page (used for gradient ids). */
export function ProjectArt({ variant, id, className }: { variant: Variant; id: string; className?: string }) {
  return (
    <svg viewBox="0 0 480 300" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`${id}-panel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c1c1c" />
          <stop offset="1" stopColor="#121212" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={GOLD} stopOpacity="0.45" />
          <stop offset="1" stopColor={GOLD} stopOpacity="0" />
        </linearGradient>
      </defs>
      {variant === "saas" && <Saas id={id} />}
      {variant === "dashboard" && <Dashboard id={id} />}
      {variant === "api" && <Api id={id} />}
      {variant === "ai" && <Ai id={id} />}
    </svg>
  );
}

function Window({ id, x = 60, y = 36, w = 360, h = 236 }: { id: string; x?: number; y?: number; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="14" fill={`url(#${id}-panel)`} stroke={LINE} />
      <path d={`M${x} ${y + 30}H${x + w}`} stroke={LINE} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 20 + i * 14} cy={y + 15} r="4" fill={i === 0 ? GOLD : SOFT} opacity={i === 0 ? 0.9 : 1} />
      ))}
      <rect x={x + w / 2 - 60} y={y + 9} width="120" height="12" rx="6" fill={FAINT} />
    </g>
  );
}

function Saas({ id }: { id: string }) {
  return (
    <g>
      <Window id={id} />
      <rect x="60.5" y="66.5" width="88" height="205" fill={FAINT} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="76" y={86 + i * 24} width={i === 0 ? 58 : 46} height="8" rx="4" fill={i === 0 ? GOLD : SOFT} opacity={i === 0 ? 0.9 : 0.6} />
      ))}
      {[0, 1, 2].map((i) => {
        const x = 168 + i * 82;
        const hot = i === 1;
        return (
          <g key={i}>
            <rect x={x} y="86" width="70" height="122" rx="10" fill={hot ? "rgba(255, 255, 255,0.08)" : FAINT} stroke={hot ? GOLD : LINE} />
            <rect x={x + 12} y="100" width="30" height="6" rx="3" fill={SOFT} />
            <rect x={x + 12} y="116" width={hot ? 40 : 34} height="14" rx="4" fill={hot ? GOLD : SOFT} opacity={hot ? 0.95 : 0.7} />
            {[0, 1, 2].map((j) => (
              <rect key={j} x={x + 12} y={144 + j * 14} width={46 - j * 6} height="5" rx="2.5" fill={SOFT} opacity="0.5" />
            ))}
            <rect x={x + 12} y="188" width="46" height="12" rx="6" fill={hot ? GOLD : "transparent"} stroke={hot ? "none" : LINE} opacity={hot ? 0.9 : 1} />
          </g>
        );
      })}
      <rect x="168" y="226" width="234" height="28" rx="8" fill={FAINT} stroke={LINE} />
      <rect x="182" y="237" width="90" height="6" rx="3" fill={SOFT} opacity="0.6" />
      <rect x="364" y="233" width="28" height="14" rx="7" fill={GOLD} opacity="0.85" />
      <circle cx="385" cy="240" r="5" fill="#121212" />
    </g>
  );
}

function Dashboard({ id }: { id: string }) {
  const line = "M84 214 L126 196 L168 204 L210 172 L252 180 L294 140 L336 150 L396 108";
  return (
    <g>
      <Window id={id} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={80 + i * 110} y="84" width="98" height="46" rx="8" fill={FAINT} stroke={i === 0 ? "rgba(255, 255, 255,0.6)" : LINE} />
          <rect x={92 + i * 110} y="96" width="34" height="5" rx="2.5" fill={SOFT} opacity="0.6" />
          <rect x={92 + i * 110} y="108" width={[52, 40, 46][i]} height="11" rx="3" fill={i === 0 ? GOLD : SOFT} opacity={i === 0 ? 0.9 : 0.75} />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M80 ${146 + i * 26}H400`} stroke={LINE} strokeDasharray="2 6" />
      ))}
      <path d={`${line} L396 236 L84 236 Z`} fill={`url(#${id}-gold)`} />
      <path d={line} fill="none" stroke={GOLD} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="art-draw" pathLength={1} />
      <circle cx="396" cy="108" r="5" fill={GOLD} />
      <circle cx="396" cy="108" r="11" fill="none" stroke={GOLD} opacity="0.35" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={86 + i * 46} y={248 - [8, 12, 6, 14, 10, 16, 12][i]} width="18" height={[8, 12, 6, 14, 10, 16, 12][i]} rx="2" fill={SOFT} opacity="0.45" />
      ))}
    </g>
  );
}

function Api({ id }: { id: string }) {
  return (
    <g>
      {/* Phone */}
      <rect x="54" y="70" width="88" height="164" rx="16" fill={`url(#${id}-panel)`} stroke={LINE} />
      <rect x="84" y="80" width="28" height="5" rx="2.5" fill={SOFT} opacity="0.6" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="68" y={100 + i * 26} width="60" height="18" rx="5" fill={i === 1 ? "rgba(255, 255, 255,0.14)" : FAINT} stroke={i === 1 ? "rgba(255, 255, 255,0.6)" : LINE} />
      ))}
      {/* Server */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="192" y={92 + i * 42} width="104" height="34" rx="8" fill={`url(#${id}-panel)`} stroke={i === 1 ? GOLD : LINE} />
          <circle cx="210" cy={109 + i * 42} r="4" fill={i === 1 ? GOLD : SOFT} />
          <rect x="224" y={106 + i * 42} width="52" height="6" rx="3" fill={SOFT} opacity="0.5" />
        </g>
      ))}
      {/* Database */}
      <g>
        <path d="M352 108v84c0 9 20 16 44 16s44-7 44-16v-84" fill={`url(#${id}-panel)`} stroke={LINE} />
        <ellipse cx="396" cy="108" rx="44" ry="16" fill="#1c1c1c" stroke={LINE} />
        <path d="M352 136c0 9 20 16 44 16s44-7 44-16M352 164c0 9 20 16 44 16s44-7 44-16" fill="none" stroke={LINE} />
        <ellipse cx="396" cy="108" rx="20" ry="6" fill="none" stroke={GOLD} opacity="0.7" />
      </g>
      {/* Connections */}
      <path d="M142 152H192" stroke={GOLD} strokeWidth="2" strokeDasharray="4 6" className="art-flow" />
      <path d="M296 152H352" stroke={GOLD} strokeWidth="2" strokeDasharray="4 6" className="art-flow" />
      <circle cx="167" cy="152" r="4" fill={GOLD} />
      <circle cx="324" cy="152" r="4" fill={GOLD} />
      <rect x="210" y="236" width="68" height="20" rx="10" fill="rgba(255, 255, 255,0.12)" stroke="rgba(255, 255, 255,0.5)" />
      <rect x="224" y="243" width="40" height="6" rx="3" fill={GOLD} opacity="0.8" />
    </g>
  );
}

function Ai({ id }: { id: string }) {
  return (
    <g>
      <Window id={id} />
      {/* User bubble */}
      <rect x="236" y="86" width="164" height="38" rx="12" fill={FAINT} stroke={LINE} />
      <rect x="252" y="99" width="110" height="6" rx="3" fill={SOFT} opacity="0.7" />
      <rect x="252" y="111" width="70" height="5" rx="2.5" fill={SOFT} opacity="0.4" />
      {/* Assistant bubble */}
      <circle cx="94" cy="152" r="14" fill="rgba(255, 255, 255,0.14)" stroke="rgba(255, 255, 255,0.6)" />
      <path d="M94 143.5 96.2 149.8 102.5 152 96.2 154.2 94 160.5 91.8 154.2 85.5 152 91.8 149.8Z" fill={GOLD} />
      <rect x="118" y="138" width="214" height="74" rx="12" fill="rgba(255, 255, 255,0.06)" stroke="rgba(255, 255, 255,0.45)" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x="134" y={154 + i * 14} width={[176, 150, 120][i]} height="6" rx="3" fill={SOFT} opacity={0.75 - i * 0.15} />
      ))}
      <rect x="134" y="196" width="46" height="8" rx="4" fill={GOLD} opacity="0.7" />
      <rect x="186" y="196" width="46" height="8" rx="4" fill={SOFT} opacity="0.4" />
      {/* Input */}
      <rect x="80" y="226" width="320" height="30" rx="15" fill={FAINT} stroke={LINE} />
      <rect x="98" y="238" width="120" height="6" rx="3" fill={SOFT} opacity="0.4" />
      <circle cx="384" cy="241" r="10" fill={GOLD} opacity="0.9" />
      <path d="M380 241h8M385 237.5l3.5 3.5-3.5 3.5" stroke="#121212" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g className="art-twinkle">
        <path d="M420 70 422.4 76.6 429 79 422.4 81.4 420 88 417.6 81.4 411 79 417.6 76.6Z" fill={GOLD} />
      </g>
    </g>
  );
}
