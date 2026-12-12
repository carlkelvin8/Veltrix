import { useId } from "react";

export type RobotMood = "idle" | "thinking" | "talking" | "happy";

/**
 * Izi, the IzipCore robot, drawn chibi-style: a big round head, a tiny body, sparkly eyes and a
 * heart on the antenna (the teal of the logo dot). Pure SVG; all motion lives in CSS (.robot-*)
 * keyed off data-mood, and the pupils follow the --look-x / --look-y custom properties (-1..1)
 * that the parent sets.
 */
export function Robot({ mood = "idle", className }: { mood?: RobotMood; className?: string }) {
  const id = useId().replace(/:/g, "");
  const shell = `url(#${id}-shell)`;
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
          <stop offset="0" stopColor="#6FA0FF" />
          <stop offset="0.55" stopColor="#7C6CFF" />
          <stop offset="1" stopColor="#A78BFA" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#5EEAD4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#14B8A6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-face`} cx="0.5" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#1A2350" />
          <stop offset="1" stopColor="#0B1029" />
        </radialGradient>
      </defs>

      <g className="robot-float">
        {/* antenna with a heart bulb */}
        <g className="robot-antenna">
          <path d="M60 22 Q58 16 61 12" fill="none" stroke="#0B1029" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="61" cy="8" r="12" fill={`url(#${id}-glow)`} className="robot-bulb-glow" />
          <path className="robot-bulb" d="M61 14 C52 8.5 54.5 1.5 61 5 C67.5 1.5 70 8.5 61 14 Z" fill="#14B8A6" />
          <circle cx="58.3" cy="6.2" r="1.3" fill="#fff" opacity="0.85" />
        </g>

        {/* round headphone ears */}
        <circle cx="13" cy="58" r="9" fill="#0B1029" />
        <circle cx="13" cy="58" r="3.5" fill="#5EEAD4" className="robot-core" />
        <circle cx="107" cy="58" r="9" fill="#0B1029" />
        <circle cx="107" cy="58" r="3.5" fill="#5EEAD4" className="robot-core" />

        {/* big round head */}
        <rect x="14" y="20" width="92" height="76" rx="36" fill={shell} />
        <ellipse cx="40" cy="30" rx="14" ry="5" fill="#fff" opacity="0.35" transform="rotate(-18 40 30)" />

        {/* face screen */}
        <rect x="23" y="31" width="74" height="55" rx="26" fill={`url(#${id}-face)`} />

        {/* eyes: the socket group blinks, the pupil group follows the pointer */}
        <g className="robot-eye">
          <g className="robot-pupil">
            <ellipse cx="44" cy="57" rx="9" ry="10.5" fill="#5EEAD4" />
            <circle cx="47.5" cy="52.5" r="3.4" fill="#fff" />
            <circle cx="41" cy="61.5" r="1.5" fill="#fff" opacity="0.8" />
          </g>
        </g>
        <g className="robot-eye">
          <g className="robot-pupil">
            <ellipse cx="76" cy="57" rx="9" ry="10.5" fill="#5EEAD4" />
            <circle cx="79.5" cy="52.5" r="3.4" fill="#fff" />
            <circle cx="73" cy="61.5" r="1.5" fill="#fff" opacity="0.8" />
          </g>
        </g>

        {/* happy eyes (hover, and when a reply lands) */}
        <g className="robot-happy-eyes" fill="none" stroke="#5EEAD4" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M36 60 Q44 49 52 60" />
          <path d="M68 60 Q76 49 84 60" />
        </g>

        {/* blush */}
        <ellipse className="robot-blush" cx="32" cy="72" rx="6.5" ry="3.8" fill="#F9A8D4" opacity="0.75" />
        <ellipse className="robot-blush" cx="88" cy="72" rx="6.5" ry="3.8" fill="#F9A8D4" opacity="0.75" />

        {/* mouth: a little cat smile, an open moving mouth while talking */}
        <path className="robot-smile" d="M54 72 Q57 76 60 72 Q63 76 66 72" fill="none" stroke="#5EEAD4" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <g className="robot-mouth">
          <rect x="55" y="70" width="10" height="8" rx="4" fill="#5EEAD4" />
          <ellipse cx="60" cy="76" rx="3" ry="1.6" fill="#F472B6" />
        </g>

        {/* thinking dots */}
        <g className="robot-dots" fill="#5EEAD4">
          <circle cx="49" cy="59" r="3.6" />
          <circle cx="60" cy="59" r="3.6" />
          <circle cx="71" cy="59" r="3.6" />
        </g>

        {/* tiny body */}
        <rect x="40" y="96" width="40" height="26" rx="13" fill="#0B1029" />
        <circle cx="60" cy="108" r="6.5" fill={shell} />
        <path className="robot-core" d="M60 111.5 C55.5 108.6 56.8 105 60 106.8 C63.2 105 64.5 108.6 60 111.5 Z" fill="#5EEAD4" />

        {/* stubby arms: the right one waves */}
        <rect x="29" y="99" width="12" height="17" rx="6" fill={shell} />
        <g className="robot-wave">
          <rect x="79" y="99" width="12" height="17" rx="6" fill={shell} />
        </g>

        {/* little feet */}
        <ellipse cx="51" cy="123.5" rx="7" ry="4" fill="#0B1029" />
        <ellipse cx="69" cy="123.5" rx="7" ry="4" fill="#0B1029" />

        {/* hearts that float up when Izi is happy */}
        <g className="robot-love" fill="#F472B6">
          <path d="M100 30 C94 26.4 95.6 21.8 100 24.2 C104.4 21.8 106 26.4 100 30 Z" />
          <path d="M108 42 C104 39.6 105 36.5 108 38.1 C111 36.5 112 39.6 108 42 Z" />
        </g>
      </g>
    </svg>
  );
}
