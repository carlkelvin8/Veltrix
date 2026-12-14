import type { ReactNode, SVGProps } from "react";
import type { ServiceIcon } from "@/data/site";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 20, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const ArrowRight = (p: IconProps) => (
  <Icon {...p}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></Icon>
);
export const ArrowUpRight = (p: IconProps) => (
  <Icon {...p}><path d="M7 17 17 7" /><path d="M8 7h9v9" /></Icon>
);
export const ArrowLeft = (p: IconProps) => (
  <Icon {...p}><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></Icon>
);
export const ArrowDown = (p: IconProps) => (
  <Icon {...p}><path d="M12 5v14" /><path d="m6 13 6 6 6-6" /></Icon>
);
export const ArrowUp = (p: IconProps) => (
  <Icon {...p}><path d="M12 19V5" /><path d="m6 11 6-6 6 6" /></Icon>
);
export const Check = (p: IconProps) => (
  <Icon {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon>
);
export const Copy = (p: IconProps) => (
  <Icon {...p}><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></Icon>
);
export const Mail = (p: IconProps) => (
  <Icon {...p}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></Icon>
);
export const User = (p: IconProps) => (
  <Icon {...p}><circle cx="12" cy="8.5" r="3.75" /><path d="M4.75 20a7.25 7.25 0 0 1 14.5 0" /></Icon>
);
export const Pencil = (p: IconProps) => (
  <Icon {...p}><path d="M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></Icon>
);
export const Menu = (p: IconProps) => (
  <Icon {...p}><path d="M4 8h16" /><path d="M4 16h16" /></Icon>
);
export const Close = (p: IconProps) => (
  <Icon {...p}><path d="M6 6l12 12" /><path d="M18 6 6 18" /></Icon>
);
export const Sparkle = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3.5 13.9 9a1.5 1.5 0 0 0 1 1l5.6 2-5.6 2a1.5 1.5 0 0 0-1 1L12 20.5 10.1 15a1.5 1.5 0 0 0-1-1L3.5 12l5.6-2a1.5 1.5 0 0 0 1-1Z" />
  </Icon>
);

// Contact form option tiles: a server stack for backend work, a plus for anything else.
export const Server = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.5" y="3.5" width="17" height="7" rx="2" />
    <rect x="3.5" y="13.5" width="17" height="7" rx="2" />
    <path d="M7.5 7h.01M7.5 17h.01M11.5 7h5M11.5 17h5" />
  </Icon>
);
export const Calendar = (p: IconProps) => (
  <Icon {...p}><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16" /></Icon>
);
export const Plus = (p: IconProps) => (
  <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>
);

const AppIcon = (p: IconProps) => (
  <Icon {...p}><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M3 9h18" /><path d="M9 9v11" /></Icon>
);
const DashboardIcon = (p: IconProps) => (
  <Icon {...p}><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></Icon>
);
const ApiIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
    <path d="M11 18.5h2" />
    <path d="M3 9.5 1.5 12 3 14.5" />
    <path d="m21 9.5 1.5 2.5-1.5 2.5" />
  </Icon>
);

export function ServiceGlyph({ name, ...p }: IconProps & { name: ServiceIcon }) {
  switch (name) {
    case "app": return <AppIcon {...p} />;
    case "dashboard": return <DashboardIcon {...p} />;
    case "api": return <ApiIcon {...p} />;
    case "ai": return <Sparkle {...p} />;
  }
}
