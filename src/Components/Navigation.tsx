import React, { useState, useEffect, useRef, useId, type MouseEventHandler } from "react";
import { useLocation } from "react-router-dom";
import styled from "styled-components";
import { SECTIONS, type SectionId } from "../data/sections";
import { useSectionNavigation } from "../helper/navigation";
import { publicAsset } from "../helper/publicAsset";
import useReducedMotion from "../hooks/useReducedMotion";

const positions: Record<SectionId, [number, number]> = { home: [0, 0], about: [1, 0], experience: [2, 0], projects: [0, 1], skills: [1, 1], certifications: [2, 1], education: [0, 2], contact: [2, 2] };
const panels: Partial<Record<SectionId, string>> = { home: "M58 67H75V97H58Z", experience: "M8 39H89V60L59 70H40L9 61Z", projects: "M38 19H72L84 33V85H38Z", certifications: "M55 47H92V98H55Z", education: "M50 15Q68 3 88 14L91 77Q69 72 50 91Z", contact: "M7 20H90L49 61Z" };

function NavigationIcon({ id, reacting }: { id: SectionId; reacting: boolean }) {
  const token = useId().replace(/:/g, ""), [column, row] = positions[id];
  const panel = reacting ? panels[id] : undefined;
  const image = <g clipPath={`url(#${token}-tile)`}>
    <image href={publicAsset("/images/3d/navigation-v3-3d.webp")} x={-column * 100} y={-row * 100} width="300" height="300" />
  </g>;
  return <IconStyled viewBox="0 0 100 100" width="48" height="48" aria-hidden="true" className={`nav-icon${reacting ? " is-reacting" : ""}`} data-icon={id}>
    <defs>
      <clipPath id={`${token}-tile`}><rect width="100" height="100"/></clipPath>
      {panel && <>
        <clipPath id={`${token}-panel`}><path d={panel}/></clipPath>
        {id === "education"
          ? <clipPath id={`${token}-book`}><path d="M13 18Q30 9 50 24Q70 9 88 18L92 83Q70 77 50 94Q30 78 9 84Z"/></clipPath>
          : <mask id={`${token}-body`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="white"/><path d={panel} fill="black"/></mask>}
      </>}
    </defs>
    {reacting && <>{id === "home" && <path d={panel} fill="#102645"/>}{id === "experience" && <path d={panel} fill="#112548" stroke="#69a1db" strokeWidth="1"/>}{id === "projects" && <path d={panel} fill="#1966cb"/>}{id === "contact" && <path d="M7 20H90L49 64Z" fill="#0d3c8b"/>}</>}
    <g className="icon-body" mask={panel && id !== "education" ? `url(#${token}-body)` : undefined}>{image}</g>
    {reacting && id === "contact" && <g className="letter reaction-part"><rect x="24" y="32" width="51" height="37" rx="3" fill="#f2f7ff" stroke="#91b9e6"/><path d="M32 42h34m-34 8h34m-34 8h22" stroke="#4086ce" strokeWidth="3" strokeLinecap="round"/></g>}
    {panel && <g clipPath={id === "education" ? `url(#${token}-book)` : undefined}><g className="moving-panel reaction-part"><g clipPath={`url(#${token}-panel)`}>{image}</g></g></g>}
    {reacting && id === "skills" && <g className="bulb-rays reaction-part" stroke="#b2e7ff" strokeWidth="3" strokeLinecap="round"><path d="M12 28 4 23m83 5 8-5M22 10l-3-8m59 8 3-8M8 47H1m90 0h8"/></g>}
    {reacting && id === "certifications" && <path className="award-spark reaction-part" d="m82 33 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#c7eeff"/>}
  </IconStyled>;
}

function ProfilePortrait({ onClick, visible }: { onClick: MouseEventHandler<HTMLAnchorElement>; visible: boolean }) {
  const reducedMotion = useReducedMotion();
  const clipId = `portrait-window-${useId().replace(/:/g, "")}`, [reaction, setReaction] = useState({ count: 0, playing: false });
  useEffect(() => { if (!reaction.playing) return; const t = setTimeout(() => setReaction(c => ({ ...c, playing: false })), 850); return () => clearTimeout(t); }, [reaction]);
  const react = () => { if (!reducedMotion) setReaction(c => ({ count: c.count + 1, playing: true })); };
  return <PortraitStyled href="#home" aria-label="Mallikarjun Reddy home" $visible={visible} className={reaction.playing ? "portrait-link is-reacting" : "portrait-link"}
    onPointerEnter={e => { if (e.pointerType === "mouse") react(); }} onClick={e => { react(); onClick(e); }}>
    <span className="portrait-frame" aria-hidden="true" />
    <svg className="portrait-clip" width="0" height="0" aria-hidden="true"><defs><clipPath id={clipId} clipPathUnits="objectBoundingBox"><path d="M0 0H1V.6153846A.5 .3846154 0 0 1 0 .6153846Z"/></clipPath></defs></svg>
    <span className="portrait-window" style={{ clipPath: reaction.playing ? `url(#${clipId})` : "circle(50% at 50% 50%)" }}><span className="portrait-tilt"><span className="portrait-motion" key={reaction.count} onAnimationEnd={e => { if (e.animationName === "portrait-emerge") setReaction(c => ({ ...c, playing: false })); }}>
      <img src={publicAsset("/images/3d/profile-mallikarjun-3d-small.webp")}
        srcSet={`${publicAsset("/images/3d/profile-mallikarjun-3d.webp")} 2x`}
        alt="Mallikarjun Reddy — 3D portrait" width="130" height="130" decoding="async" />
    </span></span></span>
  </PortraitStyled>;
}

export default function Navigation({ onClose, isOpen = true, onMotionChange }: {
  onClose?: () => void; isOpen?: boolean; onMotionChange?: (paused: boolean) => void;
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

  return <NavigationStyled aria-label="Portfolio sections">
    <div className="avatar"><ProfilePortrait onClick={handleSectionClick("home")} visible={isOpen} /></div>
    <ul className="nav-items">
      {SECTIONS.map(item => <li className="nav-item" key={item.id}>
        <a href={`#${item.id}`} className={`${activeSection === item.id ? "active-class" : ""} ${clickedTab.id === item.id ? "is-clicked" : ""}`.trim()} aria-current={activeSection === item.id ? "location" : undefined} onClick={handleSectionClick(item.id)}>
          <span key={`sheen-${clickedTab.id === item.id ? clickedTab.count : 0}`} aria-hidden="true" className="nav-sheen" />
          <NavigationIcon key={`icon-${clickedTab.id === item.id ? clickedTab.count : 0}`} id={item.id} reacting={clickedTab.id === item.id} />
          <span className="nav-label">{item.label}</span>
        </a>
      </li>)}
    </ul>
    <footer className="footer">
      {onMotionChange && <label>
        <input type="checkbox" checked={reducedMotion} onChange={event => onMotionChange(event.target.checked)} />
        Reduce motion
      </label>}
      <p><b>&copy; {new Date().getFullYear()} Mallikarjun Reddy</b></p>
    </footer>
  </NavigationStyled>;
}

const IconStyled = styled.svg`
  display: inline-block; width: 48px; height: 48px; flex-shrink: 0; margin-right: 10px; vertical-align: middle; overflow: visible; isolation: isolate;
  .moving-panel, .icon-body, .letter { transform-box: view-box; }
  &[data-icon="home"] .moving-panel { transform-origin: 58px 82px; animation: door-open .75s ease-in-out; }
  &[data-icon="experience"] .moving-panel { transform-origin: 50px 39px; animation: bag-open .75s ease-in-out; }
  &[data-icon="projects"] .moving-panel { transform-origin: 38px 52px; animation: project-fan .75s ease-in-out; }
  &[data-icon="education"] .moving-panel { transform-origin: 50px 50px; animation: page-turn .75s ease-in-out; }
  &[data-icon="contact"] .moving-panel { transform-origin: 49px 20px; animation: envelope-open .75s ease-in-out; }
  &[data-icon="certifications"] .moving-panel { transform-origin: 73px 68px; animation: award-pop .75s ease-in-out; }
  &[data-icon="about"].is-reacting .icon-body { transform-origin: 50px 50px; animation: info-spin .75s ease-in-out; }
  &[data-icon="skills"].is-reacting .icon-body { transform-origin: 50px 50px; animation: bulb-light .75s ease-in-out; }
  .letter { animation: letter-rise .75s ease-in-out; } .bulb-rays, .award-spark { animation: sparkle .75s ease-in-out; opacity: 0; }
  @keyframes door-open { 0%, 100% { transform: perspective(160px) rotateY(0); } 40%, 65% { transform: perspective(160px) rotateY(-78deg); } }
  @keyframes bag-open { 0%, 100% { transform: perspective(160px) rotateX(0); } 40%, 65% { transform: perspective(160px) rotateX(115deg); } }
  @keyframes project-fan { 0%, 100% { transform: rotate(0) translateY(0); } 45%, 65% { transform: rotate(13deg) translateY(-7px); } }
  @keyframes page-turn { 0%, 100% { transform: perspective(180px) rotateY(0); } 45%, 65% { transform: perspective(180px) rotateY(-155deg); } }
  @keyframes envelope-open { 0%, 100% { transform: perspective(160px) rotateX(0); } 35%, 70% { transform: perspective(160px) rotateX(160deg); } }
  @keyframes letter-rise { 0%, 15%, 100% { transform: translateY(0); opacity: 0; } 45%, 65% { transform: translateY(-15px); opacity: 1; } }
  @keyframes award-pop { 0%, 100% { transform: scale(1); } 45% { transform: scale(1.2) rotate(-10deg); } 65% { transform: scale(1.1) rotate(6deg); } }
  @keyframes info-spin { 0%, 100% { transform: perspective(180px) rotateY(0); } 65% { transform: perspective(180px) rotateY(360deg); } }
  @keyframes bulb-light { 0%, 100% { filter: drop-shadow(0 0 0 #83d9ff00); } 45%, 65% { filter: drop-shadow(0 0 9px #83d9ff); } }
  @keyframes sparkle { 0%, 100% { opacity: 0; } 35%, 65% { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { &, & * { animation: none !important; transition: none !important; } }
`;
const PortraitStyled = styled.a<{ $visible: boolean }>`
  --portrait-size: clamp(96px, 22vw, 130px); display: inline-block; width: var(--portrait-size); height: var(--portrait-size); position: relative; border-radius: 50%; -webkit-tap-highlight-color: transparent;
  &:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 8px; }
  .portrait-frame { position: absolute; inset: 0; box-sizing: border-box; border-radius: 50%; border: 3px solid var(--primary-color); background: radial-gradient(circle at 35% 25%, rgba(var(--primary-color-rgb), .2), var(--sidebar-dark-color) 75%); box-shadow: inset 0 2px 8px rgba(var(--primary-color-rgb), .15), 0 8px 24px rgba(var(--primary-color-rgb), .2); }
  .portrait-clip { position: absolute; pointer-events: none; } .portrait-window { position: absolute; inset: 3px; pointer-events: none; }
  &.is-reacting .portrait-window { top: calc(3px - var(--portrait-size) * .3); }
  .portrait-tilt { display: block; position: absolute; inset: auto 0 0; height: calc(var(--portrait-size) - 6px); }
  .portrait-motion { display: block; position: relative; width: 100%; height: 100%; transform-origin: 50% 100%; }
  img { display: block; width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 3px 3px #0003); }
  &.is-reacting .portrait-motion { animation: portrait-emerge .75s ease-in-out; animation-play-state: ${({ $visible }) => $visible ? "running" : "paused"}; }
  @keyframes portrait-emerge { 0%, 100% { transform: translateY(0) scale(1); } 35%, 55% { transform: translateY(-12px) scale(1.16); } 75% { transform: translateY(-3px) scale(1.04); } }
  @media (prefers-reduced-motion: reduce) { &, & *, & *::after { animation: none !important; transition: none !important; transform: none !important; } }
`;
const NavigationStyled = styled.nav`
  display: flex; justify-content: space-between; flex-direction: column; align-items: center; height: 100%; width: 100%;
  .avatar { width: 100%; border-bottom: 1px solid var(--border-color); text-align: center; padding: 1.8rem 0; }
  .nav-items { width: 100%; padding: 14px 12px; flex: 1; display: grid; align-content: start; gap: 6px; li { display: block; min-width: 0; } }
  .nav-items a { display: flex; align-items: center; min-height: 56px; padding: 8px 12px; position: relative; isolation: isolate; overflow: hidden; border: 1px solid transparent; border-radius: 16px; color: var(--font-light-color); font-size: 15px; font-weight: 600; letter-spacing: .01em; transition: background-color .2s, border-color .2s, box-shadow .2s, color .2s, transform .2s; -webkit-tap-highlight-color: transparent; &:hover { background-color: rgba(var(--primary-color-rgb), .07); color: var(--white-color); } &:active { transform: scale(.98); } }
  .nav-label { color: inherit; }
  .nav-items a.active-class { color: var(--accent-on-surface); background: linear-gradient(125deg, rgba(var(--primary-color-rgb), .32), rgba(var(--primary-color-rgb), .09)); border-color: rgba(var(--primary-color-rgb), .45); box-shadow: inset 0 1px 0 rgba(218, 242, 255, .35), inset 0 -1px 0 rgba(var(--primary-color-rgb), .12), 0 5px 16px rgba(var(--primary-color-rgb), .14); backdrop-filter: blur(12px); }
  .nav-sheen { position: absolute; inset: -50% auto -50% 0; width: 35%; pointer-events: none; z-index: -1; opacity: 0; background: linear-gradient(90deg, transparent, rgba(219, 244, 255, .4), transparent); transform: translateX(-160%) skewX(-20deg); }
  .nav-items a.is-clicked .nav-sheen { animation: nav-liquid-sweep .7s ease-out 1; }
  @keyframes nav-liquid-sweep { 0% { transform: translateX(-160%) skewX(-20deg); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateX(420%) skewX(-20deg); opacity: 0; } }
  .light-theme & .nav-items a.active-class { background: linear-gradient(125deg, rgba(235, 249, 255, .94), rgba(136, 191, 252, .38)); border-color: rgba(var(--primary-color-rgb), .3); box-shadow: inset 0 1px 0 #fff, 0 5px 16px rgba(var(--primary-color-rgb), .12); }
  @media(prefers-reduced-motion: reduce) { .nav-items a, .nav-icon { transition: none; } .nav-items a.is-clicked .nav-sheen { animation: none; } }
  footer {
    border-top: 1px solid var(--border-color); width: 100%; text-align: center; font-size: .85rem;
    label { display: inline-flex; align-items: center; min-height: 44px; gap: .5rem; cursor: pointer; }
    input { width: 1rem; height: 1rem; accent-color: var(--primary-color); }
    p { padding: 1rem 0; }
    label + p { padding-top: 0; }
  }
`;
