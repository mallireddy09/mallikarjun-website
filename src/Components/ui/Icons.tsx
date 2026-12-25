import type { SVGProps } from "react";
import type { SkillSymbol } from "../../types/portfolio";

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function SunIcon(props: IconProps) {
  return <Icon {...props}><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" /></Icon>;
}

export function MoonIcon(props: IconProps) {
  return <Icon {...props}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></Icon>;
}

export function MenuIcon(props: IconProps) {
  return <Icon {...props}><path d="M4 7h16M4 12h16M4 17h16" /></Icon>;
}

export function CloseIcon(props: IconProps) {
  return <Icon {...props}><path d="M6 6l12 12M18 6 6 18" /></Icon>;
}

export function DownloadIcon(props: IconProps) {
  return <Icon {...props}><path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16" /></Icon>;
}

export function ArrowBackIcon(props: IconProps) {
  return <Icon {...props}><path d="M19 12H5m0 0 6 6m-6-6 6-6" /></Icon>;
}

export function ArrowRightIcon(props: IconProps) {
  return <Icon {...props}><path d="M5 12h14m0 0-5-5m5 5-5 5" /></Icon>;
}

export function ArrowUpRightIcon(props: IconProps) {
  return <Icon {...props}><path d="M7 17 17 7m0 0H9m8 0v8" /></Icon>;
}

export function CopyIcon(props: IconProps) {
  return <Icon {...props}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></Icon>;
}

export function CheckIcon(props: IconProps) {
  return <Icon {...props}><path d="M5 13l4 4L19 7" /></Icon>;
}

export function ClockIcon(props: IconProps) {
  return <Icon {...props}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>;
}

export function ShieldIcon(props: IconProps) {
  return <Icon {...props}><path d="M12 3 4.5 6.2v5.4c0 4.6 3.2 8.4 7.5 9.4 4.3-1 7.5-4.8 7.5-9.4V6.2L12 3Z" /><path d="m9.25 12 1.85 1.85 3.65-3.85" /></Icon>;
}

export function ResilienceIcon(props: IconProps) {
  return <Icon {...props}><path d="M20 11a8 8 0 1 0 2.05 5.33" /><path d="M20 4v7h-7" /><path d="M12 8.5v4" /><path d="M12 15.5h.01" /></Icon>;
}

export function PulseIcon(props: IconProps) {
  return <Icon {...props}><path d="M3 12h4l2.5-7 5 14 2.5-7h4" /></Icon>;
}

export function LayoutInterfaceIcon(props: IconProps) {
  return <Icon {...props}><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></Icon>;
}

const SKILL_SYMBOL_PATHS: Record<Exclude<SkillSymbol, "pulse" | "governance">, string> = {
  code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 3l-4 18",
  stream: "M2 7q5-4 10 0t10 0M2 12q5-4 10 0t10 0M2 17q5-4 10 0t10 0",
  workflow: "M3 3h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6zM9 6h6M6 9v6q0 3 3 3h6",
  database: "M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0",
  cloud: "M7 19a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8Z",
  quality: "M20 12v8H4V4h11M9 11l3 3 9-10",
};

export function SkillSymbolIcon({ name, ...props }: IconProps & { name: SkillSymbol }) {
  if (name === "pulse") return <PulseIcon strokeWidth="1.7" {...props} />;
  if (name === "governance") return <ShieldIcon strokeWidth="1.7" {...props} />;
  return <Icon strokeWidth="1.7" {...props}><path d={SKILL_SYMBOL_PATHS[name]} /></Icon>;
}
