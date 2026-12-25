import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";
import useFocusTrap, { FOCUSABLE_SELECTOR, getVisibleFocusables } from "../../hooks/useFocusTrap";

export interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  maxWidth?: "xs" | "sm";
  className?: string;
  children: ReactNode;
}

function hasScrollableAncestor(target: Element, stopAt: Element, event: WheelEvent | TouchEvent) {
  const horizontalWheel = event instanceof WheelEvent && Math.abs(event.deltaX) > Math.abs(event.deltaY);
  let node: Element | null = target;
  while (node && node !== stopAt) {
    if (node instanceof HTMLElement) {
      const canScrollY = node.scrollHeight > node.clientHeight;
      const canScrollX = node.scrollWidth > node.clientWidth;
      if (horizontalWheel ? canScrollX : (canScrollY || (event.type === "touchmove" && canScrollX))) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

export default function ModalDialog({
  open,
  onClose,
  ariaLabelledBy,
  ariaDescribedBy,
  maxWidth = "sm",
  className,
  children,
}: ModalDialogProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const backdropMouseDown = useRef(false);

  const getFocusables = useCallback(
    () => (paperRef.current ? getVisibleFocusables(paperRef.current) : []),
    [],
  );
  const getPaper = useCallback(() => paperRef.current, []);

  useFocusTrap({
    active: open,
    getItems: getFocusables,
    onEscape: onClose,
    fallbackFocus: getPaper,
    capture: true,
  });

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement instanceof HTMLElement || document.activeElement instanceof SVGElement
      ? document.activeElement
      : null;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;
    const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);
    if (scrollbarWidth > 0) {
      const currentPadding = parseFloat(getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    const inertSiblings: HTMLElement[] = [];
    for (const child of Array.from(body.children)) {
      if (child instanceof HTMLElement && child !== backdropRef.current && !child.inert) {
        child.inert = true;
        inertSiblings.push(child);
      }
    }

    const focusTarget = paperRef.current?.querySelector<HTMLElement>("[data-autofocus], [autofocus]")
      ?? paperRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
      ?? paperRef.current;
    focusTarget?.focus({ preventScroll: true });

    const blockOutsideScroll = (event: WheelEvent | TouchEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !paperRef.current?.contains(target) || !hasScrollableAncestor(target, paperRef.current, event)) {
        event.preventDefault();
      }
    };

    document.addEventListener("wheel", blockOutsideScroll, { passive: false });
    document.addEventListener("touchmove", blockOutsideScroll, { passive: false });

    return () => {
      document.removeEventListener("wheel", blockOutsideScroll);
      document.removeEventListener("touchmove", blockOutsideScroll);
      for (const sibling of inertSiblings) sibling.inert = false;
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
      if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === "function") {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <Backdrop
      ref={backdropRef}
      data-modal-dialog=""
      data-modal-backdrop=""
      className={className}
      onMouseDown={event => {
        backdropMouseDown.current = event.target === event.currentTarget;
      }}
      onClick={event => {
        if (backdropMouseDown.current && event.target === event.currentTarget) onClose();
        backdropMouseDown.current = false;
      }}
    >
      <Paper
        ref={paperRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        tabIndex={-1}
        $maxWidth={maxWidth}
      >
        {children}
      </Paper>
    </Backdrop>,
    document.body,
  );
}

export const DialogHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 12px;
  border-bottom: 1px solid var(--border-subtle);
  h2 { font-size: 1.125rem; line-height: 1.3; font-weight: 700; color: var(--ink-primary); margin: 0; }
  .close-btn {
    flex: none;
    width: 44px; height: 44px;
    display: inline-flex; align-items: center; justify-content: center;
    border: 1px solid transparent; border-radius: var(--radius-pill);
    background: transparent; color: var(--ink-secondary); cursor: pointer;
    &:hover { background-color: var(--surface-raised); color: var(--ink-primary); }
  }
`;

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1300;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background-color: var(--surface-overlay);
  touch-action: none;
`;

const Paper = styled.div<{ $maxWidth: "xs" | "sm" }>`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: ${({ $maxWidth }) => ($maxWidth === "xs" ? "400px" : "600px")};
  max-height: calc(100dvh - 32px);
  overflow: hidden;
  border-radius: var(--radius-xl);
  border: 1px solid var(--border-subtle);
  background-color: var(--surface-canvas);
  color: var(--ink-primary);
  box-shadow: var(--shadow-modal);
  touch-action: auto;

  &:focus { outline: none; }
`;
