export type RobotMood = "idle" | "thinking" | "talking" | "happy";

// One official mascot render per mood (public/izi), all cropped to the same box so Izi keeps
// the same size when the mood changes.
const MOOD_IMAGES: Record<RobotMood, string> = {
  idle: "/izi/izi-neutral.webp",
  thinking: "/izi/izi-thinking.webp",
  talking: "/izi/izi-working.webp",
  happy: "/izi/izi-happy.webp",
};

const MOODS = Object.keys(MOOD_IMAGES) as RobotMood[];

/**
 * Izi, the IzipCore AI companion, from the official mascot renders. Every mood image is in the
 * page at once and CSS (.robot-*) shows the one matching data-mood, so a change is an instant
 * crossfade with nothing left to load. Izi leans toward the pointer through the --look-x /
 * --look-y custom properties (-1..1) the parent sets. Decorative: the launcher button carries the
 * accessible name.
 */
export function Robot({ mood = "idle", className }: { mood?: RobotMood; className?: string }) {
  return (
    <span className={className ? `robot ${className}` : "robot"} data-mood={mood} aria-hidden="true">
      <span className="robot-float">
        {MOODS.map((m) => (
          // Plain <img>: four tiny, already-optimised files that must all be ready for a crossfade.
          <img
            key={m}
            className={`robot-img robot-img-${m}`}
            src={MOOD_IMAGES[m]}
            alt=""
            width={256}
            height={256}
            decoding="async"
            draggable={false}
          />
        ))}
      </span>
    </span>
  );
}
