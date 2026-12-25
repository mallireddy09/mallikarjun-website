import { useLayoutEffect, useState } from "react";

export interface HeroPreviewRegion { left: number; top: number; width: number; height: number; }

const VIEWPORT_MARGIN = 16;
const TRIGGER_GAP = 12;
const ICON_GAP = 24;
const DIAGRAM_GAP = 20;
const MIN_PREVIEW_WIDTH = 180;
const MIN_PREVIEW_HEIGHT = 100;
const MIN_ABOVE_HEIGHT = 140;

export function computeHeroPreviewRegion(
  viewport: { width: number; height: number },
  text: Pick<DOMRectReadOnly, "left" | "right">,
  icons: Pick<DOMRectReadOnly, "top" | "bottom">,
  options: {
    diagramLeft?: number;
    impactBottom?: number;
    sidebarRight?: number;
    headerBottom?: number;
    trigger?: Pick<DOMRectReadOnly, "left" | "right" | "top" | "bottom"> | null;
  } = {},
): HeroPreviewRegion | null {
  const { width, height } = viewport;
  const minTop = options.headerBottom !== undefined ? Math.max(VIEWPORT_MARGIN, options.headerBottom + TRIGGER_GAP) : VIEWPORT_MARGIN;
  const sidebarEdge = options.sidebarRight !== undefined ? options.sidebarRight + VIEWPORT_MARGIN : VIEWPORT_MARGIN;
  const left = Math.max(VIEWPORT_MARGIN, text.left, sidebarEdge);
  const diagramRight = options.diagramLeft !== undefined && options.diagramLeft > text.left + 100
    ? options.diagramLeft - DIAGRAM_GAP
    : width - VIEWPORT_MARGIN;
  const right = Math.min(width - VIEWPORT_MARGIN, text.right, diagramRight);
  const aboveBottom = Math.min(height - VIEWPORT_MARGIN, icons.top - ICON_GAP);
  const belowTop = Math.max(minTop, icons.bottom + ICON_GAP, (options.impactBottom ?? icons.bottom) + ICON_GAP);
  const placeAbove = aboveBottom - minTop >= MIN_ABOVE_HEIGHT;
  const top = placeAbove ? minTop : belowTop;
  const bottom = placeAbove ? aboveBottom : height - VIEWPORT_MARGIN;

  let next: HeroPreviewRegion | null = null;
  if (right - left >= MIN_PREVIEW_WIDTH && bottom - top >= MIN_PREVIEW_HEIGHT) {
    next = { left, top, width: right - left, height: bottom - top };
  } else if (width - VIEWPORT_MARGIN * 2 >= MIN_PREVIEW_WIDTH && height - minTop - VIEWPORT_MARGIN >= MIN_PREVIEW_HEIGHT) {
    next = { left: VIEWPORT_MARGIN, top: minTop, width: width - VIEWPORT_MARGIN * 2, height: height - minTop - VIEWPORT_MARGIN };
  }

  if (next && options.trigger) {
    const target = options.trigger;
    const offscreen = target.bottom <= minTop || target.top >= height - VIEWPORT_MARGIN
      || target.right <= next.left || target.left >= width - VIEWPORT_MARGIN;
    if (offscreen) {
      next = null;
    } else if (
      next.left < target.right + TRIGGER_GAP
      && next.left + next.width > target.left - TRIGGER_GAP
      && next.top < target.bottom + TRIGGER_GAP
      && next.top + next.height > target.top - TRIGGER_GAP
    ) {
      const above = { left: next.left, top: minTop, width: next.width, height: Math.min(height - VIEWPORT_MARGIN, target.top - TRIGGER_GAP) - minTop };
      const splitBelowTop = Math.max(minTop, target.bottom + TRIGGER_GAP);
      const below = { left: next.left, top: splitBelowTop, width: next.width, height: height - VIEWPORT_MARGIN - splitBelowTop };
      next = above.height >= below.height ? above : below;
      if (next.width < MIN_PREVIEW_WIDTH || next.height < MIN_PREVIEW_HEIGHT) next = null;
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
      const nav = document.getElementById("site-nav");
      const navVisible = nav?.getAttribute("aria-hidden") === "false";
      const navRect = navVisible ? nav.getBoundingClientRect() : undefined;
      const isTopBar = Boolean(navVisible && nav.classList.contains("site-topbar"));
      const next = computeHeroPreviewRegion(
        { width: innerWidth, height: innerHeight },
        intro.getBoundingClientRect(),
        social.getBoundingClientRect(),
        {
          diagramLeft: document.querySelector(".hero-art")?.getBoundingClientRect().left,
          impactBottom: document.querySelector(".impact-bar")?.getBoundingClientRect().bottom,
          headerBottom: isTopBar && navRect ? navRect.bottom : undefined,
          sidebarRight: !isTopBar && navRect ? navRect.right : undefined,
          trigger: trigger?.getBoundingClientRect(),
        },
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
