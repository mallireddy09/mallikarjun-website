import { useLayoutEffect, useState } from "react";

export interface HeroPreviewRegion { left: number; top: number; width: number; height: number; }

export function computeHeroPreviewRegion(
  viewport: { width: number; height: number },
  text: Pick<DOMRectReadOnly, "left" | "right">,
  icons: Pick<DOMRectReadOnly, "top" | "bottom">,
  options: {
    diagramLeft?: number;
    impactBottom?: number;
    sidebarRight?: number;
    trigger?: Pick<DOMRectReadOnly, "left" | "right" | "top" | "bottom"> | null;
  } = {}
): HeroPreviewRegion | null {
  const { width: W, height: H } = viewport;
  const sidebarEdge = options.sidebarRight !== undefined ? options.sidebarRight + 16 : 16;
  const left = Math.max(16, text.left, sidebarEdge);
  const right = Math.min(W - 16, text.right, options.diagramLeft !== undefined && options.diagramLeft > text.left + 100 ? options.diagramLeft - 20 : W - 16);
  const aboveBottom = Math.min(H - 16, icons.top - 24);
  const belowTop = Math.max(16, icons.bottom + 24, (options.impactBottom ?? icons.bottom) + 24);
  const top = aboveBottom - 16 >= 140 ? 16 : belowTop;
  const bottom = top === 16 ? aboveBottom : H - 16;
  let next: HeroPreviewRegion | null = right - left >= 180 && bottom - top >= 100
    ? { left, top, width: right - left, height: bottom - top }
    : (W - 32 >= 180 && H - 32 >= 100 ? { left: 16, top: 16, width: W - 32, height: H - 32 } : null);
  if (next && options.trigger) {
    const target = options.trigger;
    if (target.bottom <= 16 || target.top >= H - 16 || target.right <= next.left || target.left >= W - 16) {
      next = null;
    } else if (next.left < target.right + 12 && next.left + next.width > target.left - 12 && next.top < target.bottom + 12 && next.top + next.height > target.top - 12) {
      const above = { left: next.left, top: 16, width: next.width, height: Math.min(H - 16, target.top - 12) - 16 };
      const splitBelowTop = Math.max(16, target.bottom + 12);
      const below = { left: next.left, top: splitBelowTop, width: next.width, height: H - 16 - splitBelowTop };
      next = above.height >= below.height ? above : below;
      if (next.width < 180 || next.height < 100) next = null;
    }
  }
  return next;
}

export default function useHeroPreviewRegion(active: boolean, trigger?: Element | null) {
  const [region, setRegion] = useState<HeroPreviewRegion | null>(null);
  useLayoutEffect(() => {
    if (!active) return;
    const intro = document.querySelector<HTMLElement>(".hero-intro");
    const social = document.querySelector<HTMLElement>(".hero-intro .social");
    if (!intro || !social) { setRegion(null); return; }
    const update = () => {
      const sidebar = document.getElementById("site-sidebar");
      const next = computeHeroPreviewRegion(
        { width: innerWidth, height: innerHeight },
        intro.getBoundingClientRect(),
        social.getBoundingClientRect(),
        {
          diagramLeft: document.querySelector(".hero-art")?.getBoundingClientRect().left,
          impactBottom: document.querySelector(".impact-bar")?.getBoundingClientRect().bottom,
          sidebarRight: sidebar?.getAttribute("aria-hidden") === "false" ? sidebar.getBoundingClientRect().right : undefined,
          trigger: trigger?.getBoundingClientRect(),
        }
      );
      setRegion(current => (
        current?.left === next?.left && current?.top === next?.top && current?.width === next?.width && current?.height === next?.height
          ? current : next
      ));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(intro);
    observer.observe(social);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => { observer.disconnect(); window.removeEventListener("resize", update); window.removeEventListener("scroll", update, true); };
  }, [active, trigger]);
  return active ? region : null;
}
