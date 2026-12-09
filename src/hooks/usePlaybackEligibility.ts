import { useEffect, useState, type RefObject } from "react";

/** True while the element is on screen, the tab is visible, and the user has not asked for reduced motion. */
export default function usePlaybackEligibility(ref: RefObject<Element | null>) {
  const [reducedMotion, setReducedMotion] = useState(() => Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));
  const [eligible, setEligible] = useState(false);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => { const reduce = Boolean(media?.matches); setReducedMotion(reduce); setEligible(visible && !reduce && !document.hidden); };
    const observer = window.IntersectionObserver ? new IntersectionObserver(entries => { visible = entries[0]?.isIntersecting ?? false; update(); }, { threshold: 0.12 }) : null;
    if (ref.current && observer) observer.observe(ref.current);
    media?.addEventListener?.("change", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => { observer?.disconnect(); media?.removeEventListener?.("change", update); document.removeEventListener("visibilitychange", update); };
  }, [ref]);
  return { eligible, reducedMotion };
}
