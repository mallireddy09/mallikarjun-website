import { useEffect, type RefObject } from "react";
import useReducedMotion from "./useReducedMotion";

const TARGETS = ".about-narrative > p, .highlights-card, .grid-item, .gallery-item, .resume-content > *, .pipeline, .skill-groups > details, .contact-banner, .skills-heading-row";

export default function useContentReveal(ref: RefObject<HTMLDivElement | null>) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const root = ref.current;
    if (!root || !window.IntersectionObserver || !Element.prototype.animate) return;
    const seen = new WeakSet<Element>();
    const animations = new Set<Animation>();
    const show = (element: Element, animate: boolean) => {
      element.classList.remove("scroll-reveal-pending");
      element.setAttribute("data-scroll-revealed", "true");
      observer.unobserve(element);
      if (!animate || reduced) return;
      const animation = element.animate([{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], { duration: 600, easing: "cubic-bezier(.2,.7,.2,1)" });
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target.classList.contains("scroll-reveal-pending")) show(entry.target, true);
      }
    }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });
    const register = () => {
      root.querySelectorAll(TARGETS).forEach(element => {
        if (seen.has(element)) return;
        seen.add(element);
        const rect = element.getBoundingClientRect();
        if (reduced || (rect.top < innerHeight && rect.bottom > 0)) show(element, false);
        else { element.classList.add("scroll-reveal-pending"); observer.observe(element); }
      });
    };
    const focus = (event: FocusEvent) => {
      const target = event.target instanceof Element ? event.target.closest(".scroll-reveal-pending") : null;
      if (target) show(target, false);
    };
    register();
    const mutations = new MutationObserver(records => {
      if (records.some(r => [...r.addedNodes].some(n => n instanceof Element))) register();
    });
    mutations.observe(root, { childList: true, subtree: true });
    root.addEventListener("focusin", focus);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      animations.forEach(a => a.cancel());
      root.querySelectorAll(".scroll-reveal-pending").forEach(el => el.classList.remove("scroll-reveal-pending"));
      root.removeEventListener("focusin", focus);
    };
  }, [ref, reduced]);
}
