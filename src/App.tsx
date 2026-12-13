import type { Theme, ThemeProps } from "./types/portfolio";
import { lazy, Suspense, useState, useEffect, useRef, useCallback, type ComponentType, type ReactNode } from "react";
import styled from "styled-components";
import { Route, Routes } from "react-router-dom";
import { IconButton } from "@mui/material";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import MenuIcon from "@mui/icons-material/Menu";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CloseIcon from "@mui/icons-material/Close";
import Navigation from "./Components/Navigation";
import PortfolioPage from "./Pages/PortfolioPage";
import ResumePage from "./Pages/ResumePage";
import { PROFILE } from "./data/profile";
import { SectionAlignmentProvider } from "./helper/navigation";
import useReducedMotion, { MotionPaused } from "./hooks/useReducedMotion";
import { DESKTOP_QUERY } from "./styles/media";

const Particle = lazy<ComponentType<ThemeProps>>(() => import("./Components/Particle").catch((error: unknown) => {
  // An unavailable decorative chunk must not unmount navigation or portfolio content.
  console.error("Could not load the particle background", error);
  return { default: () => null };
}));

export default function App() {
  const [theme, setTheme] = useState<Theme>("dark-theme");
  useEffect(() => { document.documentElement.className = theme; }, [theme]);
  const toggleTheme = () => setTheme(previous => previous === "light-theme" ? "dark-theme" : "light-theme");

  return <SectionAlignmentProvider>
    <Routes>
      <Route path={PROFILE.resume} element={<SiteLayout theme={theme} toggleTheme={toggleTheme} resumeOnly><ResumePage /></SiteLayout>} />
      <Route path="/*" element={<SiteLayout theme={theme} toggleTheme={toggleTheme}><PortfolioPage /></SiteLayout>} />
    </Routes>
  </SectionAlignmentProvider>;
}

function SiteLayout({ children, theme, toggleTheme, resumeOnly = false }: {
  children: ReactNode; theme: Theme; toggleTheme: () => void; resumeOnly?: boolean;
}) {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);
  const [navToggle, setNavToggle] = useState(isDesktop);
  const [controlsHidden, setControlsHidden] = useState(false);
  const [paused, setPaused] = useState(false);
  const systemReduced = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const isOverlayOpen = !resumeOnly && navToggle && !isDesktop;
  const closeNav = useCallback(() => {
    setNavToggle(false);
    menuButtonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    let previousScroll = window.scrollY;
    const onScroll = () => {
      const currentScroll = Math.max(0, window.scrollY);
      if (currentScroll <= 64) setControlsHidden(false);
      else if (Math.abs(currentScroll - previousScroll) < 8) return;
      else setControlsHidden(currentScroll > previousScroll);
      previousScroll = currentScroll;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const onChange = ({ matches }: MediaQueryListEvent) => { setIsDesktop(matches); setNavToggle(matches); };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("nav-open", isOverlayOpen);
    // The OS preference can remove the focused motion control while the drawer is open.
    if (isOverlayOpen && systemReduced && document.activeElement === document.body) {
      menuButtonRef.current?.focus({ preventScroll: true });
    }
    return () => document.body.classList.remove("nav-open");
  }, [isOverlayOpen, systemReduced]);

  useEffect(() => {
    if (!navToggle || resumeOnly) return undefined;
    if (isOverlayOpen) document.querySelector<HTMLElement>("#site-sidebar a[href]")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === "Escape") closeNav();
      if (event.key === "Tab" && isOverlayOpen) {
        const menuItems = [...document.querySelectorAll<HTMLElement>("#site-sidebar a[href], #site-sidebar input, .site-controls button")];
        const index = menuItems.findIndex(item => item === document.activeElement);
        const next = index < 0 ? (event.shiftKey ? menuItems.length - 1 : 0) : (index + (event.shiftKey ? -1 : 1) + menuItems.length) % menuItems.length;
        event.preventDefault();
        // Native focus scrolls short drawers far enough to show the next item.
        menuItems[next]?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navToggle, isOverlayOpen, resumeOnly, closeNav]);

  return <MotionPaused value={paused}>
    <div className="App" data-reduced-motion={paused || systemReduced ? "" : undefined}>
      {!resumeOnly && (
        <div role={isOverlayOpen ? "dialog" : undefined} aria-modal={isOverlayOpen || undefined}
          aria-label={isOverlayOpen ? "Site navigation" : undefined}>
          {!isOverlayOpen && <a className="skip-link" href="#main-content">Skip to content</a>}
          <SiteNetworkStyled aria-hidden="true">
            <Suspense fallback={null}><Particle theme={theme} /></Suspense>
          </SiteNetworkStyled>
          <SidebarStyled id="site-sidebar" className={navToggle ? "nav-toggle" : ""} aria-hidden={!navToggle} inert={!navToggle}>
            <Navigation onClose={isDesktop ? undefined : closeNav} isOpen={navToggle}
              onMotionChange={systemReduced ? undefined : setPaused} />
          </SidebarStyled>
          {isOverlayOpen && <button type="button" className="nav-overlay" onClick={closeNav} tabIndex={-1} aria-label="Close navigation" />}
          <div className={`site-controls${controlsHidden && !isOverlayOpen ? " is-hidden" : ""}`}>
            <button type="button" className="theme-toggle-btn" onClick={toggleTheme} aria-label="Toggle theme"
              aria-pressed={theme === "light-theme"} aria-description={theme === "light-theme" ? "Light theme active" : "Dark theme active"}>
              {theme === "dark-theme" ? <LightModeIcon /> : <DarkModeIcon />}
            </button>
            <div className="ham-burger-menu">
              <IconButton ref={menuButtonRef} onClick={() => navToggle ? closeNav() : setNavToggle(true)} aria-label={navToggle ? "Close menu" : "Open menu"} aria-expanded={navToggle} aria-controls="site-sidebar">
                {navToggle ? <CloseIcon className="mobile-menu-icon" /> : <MenuIcon className="mobile-menu-icon" />}
                <MoreVertIcon className="desktop-menu-icon" />
              </IconButton>
            </div>
          </div>
        </div>
      )}
      <MainContentStyled id="main-content" tabIndex={-1} inert={isOverlayOpen} $sidebarOpen={!resumeOnly && isDesktop && navToggle}>
        <div className="lines" aria-hidden="true"><div className="line-1" /><div className="line-2" /><div className="line-3" /><div className="line-4" /></div>
        {children}
      </MainContentStyled>
    </div>
  </MotionPaused>;
}

const SiteNetworkStyled = styled.div`position: fixed; inset: 0; z-index: 2; pointer-events: none;`;
const SidebarStyled = styled.div`
  overscroll-behavior: contain; scroll-padding-block: .5rem;
  width: min(var(--sidebar-width), 85vw); position: fixed; top: 0; left: 0; height: 100vh; height: 100dvh;
  background-color: var(--sidebar-dark-color); overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); z-index: 20; border-right: 1px solid var(--border-color);
  padding-bottom: var(--safe-bottom); transform: translateX(-100%); box-shadow: 4px 0 24px rgba(0, 0, 0, 0.3);
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background-color: var(--border-color); border-radius: 10px; }
`;
const MainContentStyled = styled.main<{ $sidebarOpen: boolean }>`
  position: relative; margin-left: ${({ $sidebarOpen }) => $sidebarOpen ? "var(--sidebar-width)" : "0"};
  min-height: 100vh; min-height: 100dvh; width: ${({ $sidebarOpen }) => $sidebarOpen ? "calc(100% - var(--sidebar-width))" : "100%"};
  max-width: 100%; overflow-x: clip; transition: margin-left 0.4s ease, width 0.4s ease;
  .lines {
    position: absolute; min-height: 100%; width: 100%; display: flex; justify-content: space-evenly; opacity: 0.25; z-index: -1; pointer-events: none;
    .line-1, .line-2, .line-3, .line-4 { width: 1px; min-height: 100vh; min-height: 100dvh; background: linear-gradient(to bottom, transparent 0%, var(--border-color) 15%, var(--border-color) 85%, transparent 100%); }
  }
`;
