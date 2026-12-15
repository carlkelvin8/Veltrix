// Official Izi mascot poses used around the site (public/izi, trimmed WebP at about 2x their
// display size). The chat launcher's moods live in Robot.tsx.
const POSES = {
  sleepy: { src: "/izi/izi-sleepy.webp", width: 508, height: 518 },
  excited: { src: "/izi/izi-excited.webp", width: 198, height: 179 },
  waving: { src: "/izi/izi-waving.webp", width: 123, height: 136 },
  cheerful: { src: "/izi/izi-cheerful.webp", width: 379, height: 400 },
  developer: { src: "/izi/izi-developer.webp", width: 448, height: 480 },
  superhero: { src: "/izi/izi-superhero.webp", width: 440, height: 409 },
  working: { src: "/izi/izi-working.webp", width: 256, height: 256 },
} as const;

export type IziPose = keyof typeof POSES;

/**
 * A decorative picture of Izi: hidden from screen readers, since the text around it always says
 * what matters. The intrinsic width and height keep the layout from shifting while it loads.
 */
export function Izi({ pose, className, eager = false }: { pose: IziPose; className?: string; eager?: boolean }) {
  const { src, width, height } = POSES[pose];
  return (
    <img
      className={className ? `izi-pic ${className}` : "izi-pic"}
      src={src}
      width={width}
      height={height}
      alt=""
      aria-hidden="true"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
    />
  );
}
