import { createContext, createElement, useCallback, useContext, useRef, type ReactNode, type RefObject } from "react";
import { createPath, useLocation, useNavigate } from "react-router-dom";
import { resolveSectionId, type SectionId } from "../data/sections";

function alignSection(sectionId: SectionId, behavior: ScrollBehavior) {
  const element = document.getElementById(sectionId);
  if (!element) return false;

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: reducedMotion ? "instant" : behavior, block: "start" });
  return true;
}

/** Moves keyboard and screen-reader focus to a section without scrolling it again. */
export function focusSection(id: SectionId) {
  const element = document.getElementById(id);
  if (!element) return;
  if (!element.hasAttribute("tabindex")) element.setAttribute("tabindex", "-1");
  element.focus({ preventScroll: true });
}

// Standalone callers may still update the fragment without a Router.
export function scrollToSection(id: string, { updateHash = true, behavior = "smooth" }: { updateHash?: boolean; behavior?: ScrollBehavior } = {}) {
  const sectionId = resolveSectionId(id);
  if (!sectionId || !alignSection(sectionId, behavior)) return false;
  if (updateHash) {
    window.history.replaceState(window.history.state, "", `#${sectionId}`);
  }
  return true;
}

type CompletedAlignment = { sourceKey: string; destination: string };
const SectionAlignmentContext = createContext<RefObject<CompletedAlignment | null> | null>(null);

export function SectionAlignmentProvider({ children }: { children: ReactNode }) {
  const alignment = useRef<CompletedAlignment | null>(null);
  return createElement(SectionAlignmentContext.Provider, { value: alignment }, children);
}

export function useAlignedSectionNavigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const sharedAlignment = useContext(SectionAlignmentContext);
  const localAlignment = useRef<CompletedAlignment | null>(null);
  const alignment = sharedAlignment ?? localAlignment;
  const replaceAlignedSection = useCallback((id: SectionId) => {
    const to = { pathname: "/", search: location.search, hash: `#${id}` };
    alignment.current = { sourceKey: location.key, destination: createPath(to) };
    void navigate(to, { replace: true, state: location.state });
  }, [alignment, location, navigate]);
  return { alignment, location, replaceAlignedSection };
}

export function useSectionNavigation() {
  const { replaceAlignedSection } = useAlignedSectionNavigation();
  return (value: string, behavior: ScrollBehavior = "smooth") => {
    const id = resolveSectionId(value);
    if (!id || !alignSection(id, behavior)) return false;
    replaceAlignedSection(id);
    return true;
  };
}
