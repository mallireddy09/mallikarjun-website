import { useEffect, useRef } from "react";

export const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function getVisibleFocusables(root: ParentNode, selector = FOCUSABLE_SELECTOR) {
  return [...root.querySelectorAll<HTMLElement>(selector)].filter(node => {
    if (node.closest("[hidden], [inert]")) return false;
    const style = getComputedStyle(node);
    return style.display !== "none" && style.visibility !== "hidden";
  });
}

export default function useFocusTrap({
  active,
  getItems,
  onEscape,
  fallbackFocus,
  capture = false,
}: {
  active: boolean;
  getItems: () => HTMLElement[];
  onEscape: () => void;
  fallbackFocus?: () => HTMLElement | null;
  capture?: boolean;
}) {
  const getItemsRef = useRef(getItems);
  const onEscapeRef = useRef(onEscape);
  const fallbackRef = useRef(fallbackFocus);
  getItemsRef.current = getItems;
  onEscapeRef.current = onEscape;
  fallbackRef.current = fallbackFocus;

  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onEscapeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = getItemsRef.current();
      if (!items.length) {
        event.preventDefault();
        fallbackRef.current?.()?.focus();
        return;
      }
      const index = items.indexOf(document.activeElement as HTMLElement);
      const next = index < 0
        ? (event.shiftKey ? items.length - 1 : 0)
        : (index + (event.shiftKey ? -1 : 1) + items.length) % items.length;
      event.preventDefault();
      items[next]?.focus();
    };
    const target = capture ? document : window;
    target.addEventListener("keydown", onKeyDown as EventListener, capture);
    return () => target.removeEventListener("keydown", onKeyDown as EventListener, capture);
  }, [active, capture]);
}
