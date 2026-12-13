import { useId } from "react";

export type RobotMood = "idle" | "thinking" | "talking" | "happy";

// Izi's palette, from the mascot sheet.
const BODY_LIGHT = "#6CCBFF";
const BODY = "#0EA5FF";
const BODY_DARK = "#2563EB";
const GLOW = "#00D8FF";
const SCREEN = "#EAF6FF";
const EYE = "#1D63E0";

/**
 * Izi, the IzipCore AI companion: a soft blue dome of a body with a scalloped hem, stubby arms and
 * legs, a glowing face screen and a Z on the chest. Pure SVG; all motion lives in CSS (.robot-*)
 * keyed off data-mood (neutral, thinking with a "?", a glowing face while talking, happy eyes and a
 * wave), and the eyes follow the --look-x / --look-y custom properties (-1..1) the parent sets.
 */
export function Robot({ mood = "idle", className }: { mood?: RobotMood; className?: string }) {
  const id = useId().replace(/:/g, "");
  const body = `url(#${id}-body)`;
  const limb = `url(#${id}-limb)`;
  return (
    <svg
      viewBox="0 0 120 132"
      className={className ? `robot ${className}` : "robot"}
      data-mood={mood}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${id}-body`} cx="0.36" cy="0.22" r="0.95">
          <stop offset="0" stopColor={BODY_LIGHT} />
          <stop offset="0.5" stopColor={BODY} />
          <stop offset="1" stopColor={BODY_DARK} />
        </radialGradient>
        <linearGradient id={`${id}-limb`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BODY} />
          <stop offset="1" stopColor={BODY_DARK} />
        </linearGradient>
        <linearGradient id={`${id}-screen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor={SCREEN} />
        </linearGradient>
        <filter id={`${id}-blur`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
      </defs>

      <g className="robot-float">
        {/* legs and feet, tucked under the hem */}
        <rect x="38" y="98" width="18" height="22" rx="9" fill={limb} />
        <rect x="64" y="98" width="18" height="22" rx="9" fill={limb} />
        <ellipse cx="46" cy="121" rx="11.5" ry="6" fill={BODY_DARK} />
        <ellipse cx="74" cy="121" rx="11.5" ry="6" fill={BODY_DARK} />

        {/* arms: the right one waves */}
        <ellipse cx="17" cy="76" rx="8" ry="12" fill={limb} transform="rotate(22 17 76)" />
        <g className="robot-wave">
          <ellipse cx="103" cy="76" rx="8" ry="12" fill={limb} transform="rotate(-22 103 76)" />
        </g>

        {/* the body: one dome from head to a scalloped hem */}
        <path
          d="M18 60 C18 27 36 8 60 8 C84 8 102 27 102 60 L102 100
             a7 5 0 0 1 -14 0 a7 5 0 0 1 -14 0 a7 5 0 0 1 -14 0
             a7 5 0 0 1 -14 0 a7 5 0 0 1 -14 0 a7 5 0 0 1 -14 0 Z"
          fill={body}
        />
        <ellipse cx="38" cy="21" rx="12" ry="4.5" fill="#fff" opacity="0.4" transform="rotate(-30 38 21)" />

        {/* glowing face screen */}
        <rect className="robot-face-glow" x="26" y="20" width="68" height="52" rx="22" fill={GLOW} filter={`url(#${id}-blur)`} />
        <rect x="29.5" y="23.5" width="61" height="45" rx="19" fill={`url(#${id}-screen)`} stroke={GLOW} strokeOpacity="0.75" strokeWidth="2" />

        {/* eyes: the outer group blinks, the inner one follows the pointer */}
        <g className="robot-eye">
          <g className="robot-pupil">
            <ellipse cx="49" cy="46" rx="6" ry="8.4" fill={EYE} />
            <circle cx="51" cy="42.2" r="1.9" fill="#fff" opacity="0.9" />
          </g>
        </g>
        <g className="robot-eye">
          <g className="robot-pupil">
            <ellipse cx="71" cy="46" rx="6" ry="8.4" fill={EYE} />
            <circle cx="73" cy="42.2" r="1.9" fill="#fff" opacity="0.9" />
          </g>
        </g>

        {/* happy eyes (hover, and when a reply lands) */}
        <g className="robot-happy-eyes" fill="none" stroke={EYE} strokeWidth="3.8" strokeLinecap="round">
          <path d="M42.5 50 Q49 40 55.5 50" />
          <path d="M64.5 50 Q71 40 77.5 50" />
        </g>

        {/* Z on the chest */}
        <path
          d="M51 77 H69.5 V80.6 L58.2 90 H69.5 V93.6 H50.5 V90 L61.8 80.6 H51 Z"
          fill="#fff"
          opacity="0.92"
          transform="skewX(-10) translate(15.5 0)"
        />

        {/* "?" while Izi is thinking */}
        <g className="robot-dots" fill="none" stroke={BODY_DARK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M98 13 Q98 6 104 6 Q110 6 110 12 Q110 16 104 18 V21" />
          <circle cx="104" cy="27" r="1.4" fill={BODY_DARK} stroke="none" />
        </g>

        {/* excited ticks around the head when Izi is happy */}
        <g className="robot-love" fill="none" stroke={BODY} strokeWidth="3.2" strokeLinecap="round">
          <path d="M14 20 L19 27" />
          <path d="M8 33 L15 35" />
          <path d="M106 20 L101 27" />
          <path d="M112 33 L105 35" />
        </g>
      </g>
    </svg>
  );
}
