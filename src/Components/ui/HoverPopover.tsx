import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEventHandler, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { HeroPreviewRegion } from "../../hooks/useHeroPreviewRegion";

export interface HoverPopoverProps {
  id?: string;
  open: boolean;
  role?: "tooltip" | "dialog";
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  region?: HeroPreviewRegion | null;
  anchorEl?: Element | null;
  placement?: "top" | "top-start" | "top-end";
  zIndex?: number;
  onPointerEnter?: PointerEventHandler<HTMLDivElement>;
  onPointerLeave?: PointerEventHandler<HTMLDivElement>;
  onClose?: (reason: "escape" | "clickaway") => void;
  clickAwayIgnoreRef?: { current: Element | null };
  children: ReactNode;
}

const VIEWPORT_PADDING = 16;
const ANCHOR_GAP = 8;

export function clampPopoverCoordinates(
  anchor: Pick<DOMRectReadOnly, "left" | "top" | "right" | "bottom" | "width">,
  surface: { width: number; height: number },
  viewport: { width: number; height: number },
) {
  const centeredLeft = anchor.left + anchor.width / 2 - surface.width / 2;
  const maxLeft = Math.max(VIEWPORT_PADDING, viewport.width - surface.width - VIEWPORT_PADDING);
  const left = Math.min(Math.max(VIEWPORT_PADDING, centeredLeft), maxLeft);

  const maxTop = Math.max(VIEWPORT_PADDING, viewport.height - surface.height - VIEWPORT_PADDING);
  let top = anchor.top - surface.height - ANCHOR_GAP;
  if (top < VIEWPORT_PADDING) {
    const below = anchor.bottom + ANCHOR_GAP;
    top = below + surface.height <= viewport.height - VIEWPORT_PADDING ? below : maxTop;
  }
  top = Math.min(Math.max(VIEWPORT_PADDING, top), maxTop);
  return { left: Math.round(left), top: Math.round(top) };
}

export default function HoverPopover({
  id,
  open,
  role = "tooltip",
  ariaLabelledBy,
  ariaDescribedBy,
  region,
  anchorEl,
  placement = "top",
  zIndex = 10,
  onPointerEnter,
  onPointerLeave,
  onClose,
  clickAwayIgnoreRef,
  children,
}: HoverPopoverProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ left: number; top: number } | null>(null);
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const hasOnClose = Boolean(onClose);

  useEffect(() => {
    if (!open || !hasOnClose) return undefined;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current?.("escape");
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target instanceof Node ? event.target : null;
      if (!target) return;
      if (surfaceRef.current?.contains(target)) return;
      if (clickAwayIgnoreRef?.current?.contains(target)) return;
      onCloseRef.current?.("clickaway");
    };
    document.addEventListener("keydown", handleKey, true);
    if (clickAwayIgnoreRef) document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKey, true);
      if (clickAwayIgnoreRef) document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open, hasOnClose, clickAwayIgnoreRef]);

  useLayoutEffect(() => {
    if (!open || !region) return undefined;
    const syncViewport = () => setViewport(prev => (
      prev.width === window.innerWidth && prev.height === window.innerHeight
        ? prev
        : { width: window.innerWidth, height: window.innerHeight }
    ));
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, [open, region]);

  useLayoutEffect(() => {
    if (!open || region || !anchorEl) {
      setCoords(null);
      return undefined;
    }
    const update = () => {
      const surface = surfaceRef.current;
      if (!surface) return;
      const anchor = anchorEl.getBoundingClientRect();
      const box = surface.getBoundingClientRect();
      const next = clampPopoverCoordinates(
        anchor,
        { width: box.width || surface.offsetWidth, height: box.height || surface.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
      );
      setCoords(prev => (prev && prev.left === next.left && prev.top === next.top ? prev : next));
    };
    update();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    if (surfaceRef.current) observer?.observe(surfaceRef.current);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, region, anchorEl]);

  if (!open) return null;

  let style: CSSProperties;
  if (region) {
    const bottom = Math.max(VIEWPORT_PADDING, viewport.height - (region.top + region.height));
    if (placement === "top-end") {
      const right = Math.max(VIEWPORT_PADDING, viewport.width - (region.left + region.width));
      style = { position: "fixed", right, bottom, maxWidth: region.width, maxHeight: region.height, zIndex };
    } else {
      style = { position: "fixed", left: region.left, bottom, maxWidth: region.width, maxHeight: region.height, zIndex };
    }
  } else {
    style = {
      position: "fixed",
      left: coords?.left ?? VIEWPORT_PADDING,
      top: coords?.top ?? VIEWPORT_PADDING,
      zIndex,
      visibility: coords ? "visible" : "hidden",
    };
  }

  return createPortal(
    <div
      ref={surfaceRef}
      id={id}
      role={role}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      style={style}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </div>,
    document.body,
  );
}
