import { useId } from "react";

export type RobotMood = "idle" | "thinking" | "talking" | "happy";

/**
 * Izi, the IzipCore robot. Pure SVG; all motion lives in CSS (.robot-*) keyed off data-mood, and
 * the pupils follow the --look-x / --look-y custom properties (-1..1) that the parent sets.
 * The antenna bulb is the teal dot from the logo.
 */
export function Robot({ mood = "idle", className }: { mood?: RobotMood; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 120 132"
      className={className ? `robot ${className}` : "robot"}
      data-mood={mood}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B7BFF" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#5EEAD4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#14B8A6" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="robot-float">
        {/* antenna */}
        <g className="robot-antenna">
          <rect x="58" y="8" width="4" height="16" rx="2" fill="#0B1029" />
          <circle cx="60" cy="8" r="11" fill={`url(#${id}-glow)`} className="robot-bulb-glow" />
          <circle cx="60" cy="8" r="5.5" fill="#14B8A6" className="robot-bulb" />
        </g>

        {/* ears */}
        <rect x="10" y="44" width="10" height="24" rx="5" fill="#0B1029" />
        <rect x="100" y="44" width="10" height="24" rx="5" fill="#0B1029" />

        {/* head */}
        <rect x="16" y="22" width="88" height="70" rx="28" fill={`url(#${id}-shell)`} />
        <rect x="16" y="22" width="88" height="70" rx="28" fill="#fff" opacity="0.12" className="robot-shine" />

        {/* face screen */}
        <rect x="26" y="34" width="68" height="46" rx="20" fill="#0B1029" />

        {/* eyes: each has a socket group (blinks) and a pupil group (follows the pointer) */}
        <g className="robot-eye">
          <g className="robot-pupil">
            <ellipse cx="45" cy="54" rx="7" ry="8" fill="#5EEAD4" />
            <circle cx="47.5" cy="51" r="2.2" fill="#fff" />
          </g>
        </g>
        <g className="robot-eye">
          <g className="robot-pupil">
            <ellipse cx="75" cy="54" rx="7" ry="8" fill="#5EEAD4" />
            <circle cx="77.5" cy="51" r="2.2" fill="#fff" />
          </g>
        </g>

        {/* happy eyes (shown on hover and when a reply lands) */}
        <g className="robot-happy-eyes" fill="none" stroke="#5EEAD4" strokeWidth="4" strokeLinecap="round">
          <path d="M38 56 q7 -9 14 0" />
          <path d="M68 56 q7 -9 14 0" />
        </g>

        {/* cheeks */}
        <ellipse cx="35" cy="68" rx="5" ry="3" fill="#F472B6" opacity="0.55" />
        <ellipse cx="85" cy="68" rx="5" ry="3" fill="#F472B6" opacity="0.55" />

        {/* mouth: a smile, which becomes an open, moving mouth while talking */}
        <path className="robot-smile" d="M53 68 q7 6 14 0" fill="none" stroke="#5EEAD4" strokeWidth="3" strokeLinecap="round" />
        <rect className="robot-mouth" x="54" y="65" width="12" height="7" rx="3.5" fill="#5EEAD4" />

        {/* body */}
        <rect x="34" y="94" width="52" height="30" rx="14" fill="#0B1029" />
        <circle cx="60" cy="109" r="6" fill={`url(#${id}-shell)`} />
        <circle cx="60" cy="109" r="2.4" fill="#5EEAD4" className="robot-core" />

        {/* arms: the right one waves */}
        <rect x="22" y="98" width="12" height="22" rx="6" fill={`url(#${id}-shell)`} />
        <g className="robot-wave">
          <rect x="86" y="98" width="12" height="22" rx="6" fill={`url(#${id}-shell)`} />
        </g>

        {/* thinking dots */}
        <g className="robot-dots" fill="#5EEAD4">
          <circle cx="50" cy="57" r="3.2" />
          <circle cx="60" cy="57" r="3.2" />
          <circle cx="70" cy="57" r="3.2" />
        </g>
      </g>
    </svg>
  );
}
