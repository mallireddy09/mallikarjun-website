import React, { useState, useEffect, useRef, useId, type MouseEventHandler, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import styled from "styled-components";
import { NAV_SECTIONS, SECTIONS, type NavSectionId, type SectionId } from "../data/sections";
import { useSectionNavigation } from "../helper/navigation";
import { publicAsset } from "../helper/publicAsset";
import useReducedMotion from "../hooks/useReducedMotion";

const positions: Record<NavSectionId, [number, number]> = { about: [1, 0], experience: [2, 0], projects: [0, 1], skills: [1, 1], credentials: [2, 1], contact: [2, 2] };
// Recenter each 100x100 sprite tile around its measured opaque artwork midpoint.
const viewBoxes: Record<NavSectionId, string> = {
  about: "0 10.8 100 100",
  experience: "-4.5 9.7 100 100",
  skills: "-0.4 4.8 100 100",
  projects: "3.9 4.9 100 100",
  credentials: "-4.1 8.7 100 100",
  contact: "-4.1 -4.9 100 100",
};
const panels: Partial<Record<NavSectionId, string>> = { experience: "M8 39H89V60L59 70H40L9 61Z", projects: "M38 19H72L84 33V85H38Z", credentials: "M55 47H92V98H55Z", contact: "M7 20H90L49 61Z" };

function NavigationIcon({ id, reacting }: { id: NavSectionId; reacting: boolean }) {
  const token = useId().replace(/:/g, ""), [column, row] = positions[id];
  const panel = reacting ? panels[id] : undefined;
  const image = <g clipPath={`url(#${token}-tile)`}>
    <image href={publicAsset("/images/3d/navigation-v3-3d.webp")} x={-column * 100} y={-row * 100} width="300" height="300" />
  </g>;
  return <IconStyled viewBox={viewBoxes[id]} width="48" height="48" aria-hidden="true" className={`nav-icon${reacting ? " is-reacting" : ""}`} data-icon={id}>
    <defs>
      <clipPath id={`${token}-tile`}><rect width="100" height="100"/></clipPath>
      {panel && <>
        <clipPath id={`${token}-panel`}><path d={panel}/></clipPath>
        <mask id={`${token}-body`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="white"/><path d={panel} fill="black"/></mask>
      </>}
    </defs>
    {reacting && <>{id === "experience" && <path d={panel} fill="#112548" stroke="#69a1db" strokeWidth="1"/>}{id === "projects" && <path d={panel} fill="#1966cb"/>}{id === "contact" && <path d="M7 20H90L49 64Z" fill="#0d3c8b"/>}</>}
    <g className="icon-body" mask={panel ? `url(#${token}-body)` : undefined}>{image}</g>
    {reacting && id === "contact" && <g className="letter reaction-part"><rect x="24" y="32" width="51" height="37" rx="3" fill="#f2f7ff" stroke="#91b9e6"/><path d="M32 42h34m-34 8h34m-34 8h22" stroke="#4086ce" strokeWidth="3" strokeLinecap="round"/></g>}
    {panel && <g className="moving-panel reaction-part"><g clipPath={`url(#${token}-panel)`}>{image}</g></g>}
    {reacting && id === "skills" && <g className="bulb-rays reaction-part" stroke="#b2e7ff" strokeWidth="3" strokeLinecap="round"><path d="M12 28 4 23m83 5 8-5M22 10l-3-8m59 8 3-8M8 47H1m90 0h8"/></g>}
    {reacting && id === "credentials" && <path className="award-spark reaction-part" d="m82 33 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#c7eeff"/>}
  </IconStyled>;
}

function BrandMark({ active, onClick }: { active: boolean; onClick: MouseEventHandler<HTMLAnchorElement> }) {
  return <BrandMarkStyled
    href="#home"
    aria-label="Mallikarjun Reddy home"
    aria-current={active ? "location" : undefined}
    className={`brand-mark-link${active ? " active-class" : ""}`}
    onClick={onClick}
  >
    <img src={publicAsset("favicon-mr.svg")} alt="" width="44" height="44" decoding="async" />
  </BrandMarkStyled>;
}

export default function Navigation({ onClose, isOpen = true, orientation = "vertical", trailingControls }: {
  onClose?: () => void;
  isOpen?: boolean;
  orientation?: "horizontal" | "vertical";
  trailingControls?: ReactNode;
}) {
  const navigateToSection = useSectionNavigation();
  const reducedMotion = useReducedMotion();
  const { hash } = useLocation();
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const [clickedTab, setClickedTab] = useState<{ id: SectionId | null; count: number }>({ id: null, count: 0 });
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const bottomSelection = useRef<{ id: SectionId; position: number } | null>(null);
  useEffect(() => { if (!isOpen) clearTimeout(closeTimer.current); return () => clearTimeout(closeTimer.current); }, [isOpen, onClose]);
  useEffect(() => { if (!clickedTab.id) return; const t = setTimeout(() => setClickedTab(c => ({ ...c, id: null })), 950); return () => clearTimeout(t); }, [clickedTab]);
  useEffect(() => {
    if (bottomSelection.current && hash !== `#${bottomSelection.current.id}`) bottomSelection.current = null;
  }, [hash]);

  useEffect(() => {
    let frame = 0;
    const updateActiveSection = () => {
      const selected = bottomSelection.current;
      const distanceFromBottom = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      // A clamped jump may land at the same offset as Contact. Retain the explicit choice until scrolling resumes.
      if (selected && distanceFromBottom <= 1 && Math.abs(window.scrollY - selected.position) <= 1) return;
      bottomSelection.current = null;
      const elements = SECTIONS.map(({ id }) => { const el = document.getElementById(id); return el ? { id, element: el } : null; })
        .filter((entry): entry is { id: SectionId; element: HTMLElement } => entry !== null);
      if (!elements.length) return;
      const marker = Math.min(window.innerHeight * 0.2, 120);
      let current = elements[0].id;
      for (const { id, element } of elements) {
        const top = element.getBoundingClientRect().top;
        // Text zoom can make the section's scroll margin larger than the usual marker.
        if (top > marker + 1 && top > (parseFloat(getComputedStyle(element).scrollMarginTop) || 0) + 1) break;
        current = id;
      }
      if (distanceFromBottom <= 24) current = elements[elements.length - 1].id;
      setActiveSection(prev => (prev === current ? prev : current));
    };
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(updateActiveSection); };
    updateActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  const handleSectionClick = (id: SectionId) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setClickedTab(c => ({ id: reducedMotion ? null : id, count: c.count + 1 }));
    if (navigateToSection(id, "instant")) {
      bottomSelection.current = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
        ? { id, position: window.scrollY } : null;
      setActiveSection(id);
    }
    clearTimeout(closeTimer.current);
    if (onClose) { if (reducedMotion) onClose(); else closeTimer.current = setTimeout(onClose, 780); }
  };

  const horizontal = orientation === "horizontal";

  return <NavigationStyled $horizontal={horizontal} aria-label="Portfolio sections">
    <div className="avatar"><BrandMark active={activeSection === "home"} onClick={handleSectionClick("home")} /></div>
    <ul className="nav-items">
      {NAV_SECTIONS.map(item => <li className="nav-item" key={item.id}>
        <a href={`#${item.id}`} className={`${activeSection === item.id ? "active-class" : ""} ${clickedTab.id === item.id ? "is-clicked" : ""}`.trim()} aria-current={activeSection === item.id ? "location" : undefined} onClick={handleSectionClick(item.id)}>
          <span key={`sheen-${clickedTab.id === item.id ? clickedTab.count : 0}`} aria-hidden="true" className="nav-sheen" />
          <NavigationIcon key={`icon-${clickedTab.id === item.id ? clickedTab.count : 0}`} id={item.id} reacting={clickedTab.id === item.id} />
          <span className="nav-label">{item.label}</span>
        </a>
      </li>)}
    </ul>
    {horizontal ? (
      <div className="nav-actions">
        {trailingControls}
      </div>
    ) : (
      <footer className="footer">
        <p><b>&copy; {new Date().getFullYear()} Mallikarjun Reddy</b></p>
      </footer>
    )}
  </NavigationStyled>;
}

const IconStyled = styled.svg`
  display: inline-block; width: 40px; height: 40px; flex-shrink: 0; margin-right: 12px; vertical-align: middle; overflow: visible; isolation: isolate;
  .moving-panel, .icon-body, .letter { transform-box: view-box; }
  &[data-icon="experience"] .moving-panel { transform-origin: 50px 39px; animation: bag-open .75s ease-in-out; }
  &[data-icon="projects"] .moving-panel { transform-origin: 38px 52px; animation: project-fan .75s ease-in-out; }
  &[data-icon="contact"] .moving-panel { transform-origin: 49px 20px; animation: envelope-open .75s ease-in-out; }
  &[data-icon="credentials"] .moving-panel { transform-origin: 73px 68px; animation: award-pop .75s ease-in-out; }
  &[data-icon="about"].is-reacting .icon-body { transform-origin: 50px 50px; animation: info-spin .75s ease-in-out; }
  &[data-icon="skills"].is-reacting .icon-body { transform-origin: 50px 50px; animation: bulb-light .75s ease-in-out; }
  .letter { animation: letter-rise .75s ease-in-out; } .bulb-rays, .award-spark { animation: sparkle .75s ease-in-out; opacity: 0; }
  @keyframes bag-open { 0%, 100% { transform: perspective(160px) rotateX(0); } 40%, 65% { transform: perspective(160px) rotateX(115deg); } }
  @keyframes project-fan { 0%, 100% { transform: rotate(0) translateY(0); } 45%, 65% { transform: rotate(13deg) translateY(-7px); } }
  @keyframes envelope-open { 0%, 100% { transform: perspective(160px) rotateX(0); } 35%, 70% { transform: perspective(160px) rotateX(160deg); } }
  @keyframes letter-rise { 0%, 15%, 100% { transform: translateY(0); opacity: 0; } 45%, 65% { transform: translateY(-15px); opacity: 1; } }
  @keyframes award-pop { 0%, 100% { transform: scale(1); } 45% { transform: scale(1.2) rotate(-10deg); } 65% { transform: scale(1.1) rotate(6deg); } }
  @keyframes info-spin { 0%, 100% { transform: perspective(180px) rotateY(0); } 65% { transform: perspective(180px) rotateY(360deg); } }
  @keyframes bulb-light { 0%, 100% { opacity: 1; } 45%, 65% { opacity: 0.78; } }
  @keyframes sparkle { 0%, 100% { opacity: 0; } 35%, 65% { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { &, & * { animation: none !important; transition: none !important; } }
`;
const BrandMarkStyled = styled.a`
  --brand-size: 68px;
  --brand-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--brand-size);
  height: var(--brand-size);
  border-radius: var(--brand-radius);
  border: 1px solid var(--border-subtle);
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.2s var(--ease-out), border-color 0.2s var(--ease-out), box-shadow 0.2s var(--ease-out);
  img { display: block; width: 100%; height: 100%; object-fit: cover; }
  &.active-class { border-color: var(--accent-border); }
  &:hover, &:focus-visible { border-color: var(--accent-border); transform: translateY(-1px) scale(1.04); }
  &:active { transform: scale(0.97); }
  &:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }
  @media (prefers-reduced-motion: reduce) { transition: none; &:hover, &:focus-visible, &:active { transform: none; } }
`;
const NavigationStyled = styled.nav<{ $horizontal: boolean }>`
  display: flex;
  justify-content: space-between;
  flex-direction: ${({ $horizontal }) => $horizontal ? "row" : "column"};
  align-items: center;
  height: 100%;
  width: 100%;
  ${({ $horizontal }) => $horizontal ? `
    max-width: var(--content-max-width);
    margin-inline: auto;
    padding-inline: clamp(1rem, 2.5vw, 2.5rem);
    gap: 12px;
    .avatar {
      flex: none;
      display: flex;
      align-items: center;
      padding: 0;
      border: 0;
    }
    .brand-mark-link { --brand-size: 44px; --brand-radius: 11px; }
    .nav-items {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 0;
      overflow-x: auto;
      scrollbar-width: none;
      &::-webkit-scrollbar { display: none; }
      li { flex: none; display: block; }
    }
    .nav-items a {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 44px;
      padding: 6px 10px;
      white-space: nowrap;
      font-size: 0.875rem;
      font-weight: 600;
    }
    .nav-icon { width: 22px; height: 22px; margin-right: 0; }
    .nav-actions {
      flex: none;
      display: flex;
      align-items: center;
      gap: 10px;
    }
  ` : `
    .avatar { width: 100%; border-bottom: 1px solid var(--border-subtle); text-align: center; padding: 24px 0; }
    .nav-items { width: 100%; padding: 16px 12px; flex: 1; display: grid; align-content: start; gap: 4px; li { display: block; min-width: 0; } }
    .nav-items a {
      display: flex; align-items: center; min-height: 48px; padding: 8px 12px;
      font-size: 15px; font-weight: 600;
    }
  `}
  .nav-items a {
    position: relative; isolation: isolate; overflow: hidden;
    border: 1px solid transparent; border-radius: var(--radius-md); color: var(--ink-secondary);
    transition: background-color 0.2s var(--ease-out), border-color 0.2s var(--ease-out), color 0.2s var(--ease-out), transform 0.15s var(--ease-out);
    -webkit-tap-highlight-color: transparent;
    &:hover { background-color: var(--surface-raised); color: var(--ink-primary); }
    &:active { transform: scale(0.98); }
  }
  .nav-label { color: inherit; line-height: 1; }
  .nav-items a.active-class {
    color: var(--accent-ink);
    background-color: var(--accent-soft);
    border-color: var(--accent-border);
  }
  .nav-sheen { position: absolute; inset: -50% auto -50% 0; width: 35%; pointer-events: none; z-index: -1; opacity: 0; background: linear-gradient(90deg, transparent, rgba(var(--accent-rgb), 0.18), transparent); transform: translateX(-160%) skewX(-20deg); }
  .nav-items a.is-clicked .nav-sheen { animation: nav-liquid-sweep .65s var(--ease-out) 1; }
  @keyframes nav-liquid-sweep { 0% { transform: translateX(-160%) skewX(-20deg); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateX(420%) skewX(-20deg); opacity: 0; } }
  @media(prefers-reduced-motion: reduce) { .nav-items a, .nav-icon { transition: none; } .nav-items a.is-clicked .nav-sheen { animation: none; } }
  footer {
    border-top: 1px solid var(--border-subtle); width: 100%; text-align: center; font-size: 0.875rem;
    p { padding: 16px 0; }
  }
`;
