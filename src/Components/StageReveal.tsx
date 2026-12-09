import type { CSSProperties } from "react";

/** Renders `text` once; motion is a CSS wipe that `prefers-reduced-motion` disables. */
export default function StageReveal({ text, animate, duration = 1100, delay = 0 }: { text: string; animate: boolean; duration?: number; delay?: number }) {
  const timing = { "--reveal-duration": `${duration}ms`, "--reveal-delay": `${delay}ms` } as CSSProperties;
  return <span className="stage-reveal" data-animate={animate || undefined} style={timing}>{text}</span>;
}
