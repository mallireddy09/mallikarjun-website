import type { Theme } from "./types/portfolio";
import { lazy, Suspense, useState, useEffect, useRef, useCallback, type ReactNode } from "react";
import { flushSync } from "react-dom";
import styled from "styled-components";
import { Route, Routes, useLocation } from "react-router-dom";
import { IconButton } from "@mui/material";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import MenuIcon from "@mui/icons-material/Menu";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CloseIcon from "@mui/icons-material/Close";
import Navigation from "./Components/Navigation";
import PortfolioPage from "./Pages/PortfolioPage";
import NotFoundPage from "./Pages/NotFoundPage";
import { PROFILE } from "./data/profile";
import { pathToSectionId, resolveSectionId, type SectionId } from "./data/sections";
import { focusSection, SectionAlignmentProvider } from "./helper/navigation";
import { DESKTOP_QUERY } from "./styles/media";

const Particle = lazy(() => import("./Components/Particle"));
const ResumePage = lazy(() => import("./Pages/ResumePage"));

export default function App() {
  const [theme, setTheme] = useState<Theme>("dark-theme");
  useEffect(() => { document.documentElement.className = theme; }, [theme]);
  const toggleTheme = () => setTheme(previous => previous === "light-theme" ? "dark-theme" : "light-theme");

  return <SectionAlignmentProvider>
    <Routes>
      <Route path={PROFILE.resume} element={<SiteRoute theme={theme} toggleTheme={toggleTheme} resume />} />
      <Route path="/*" element={<SiteRoute theme={theme} toggleTheme={toggleTheme} />} />
    </Routes>
  </SectionAlignmentProvider>;
}

/**
 * Both routes render this same component so the layout keeps its drawer state across them.
 * Legacy section paths such as /about stay on the portfolio; any other path is a real miss.
 */
function SiteRoute({ theme, toggleTheme, resume = false }: { theme: Theme; toggleTheme: () => void; resume?: boolean }) {
  const { pathname } = useLocation();
  const portfolio = !resume && (pathname === "/" || resolveSectionId(pathToSectionId(pathname)) !== undefined);
  return <SiteLayout theme={theme} toggleTheme={toggleTheme} resumeOnly={!portfolio}>
    {resume ? <Suspense fallback={null}><ResumePage /></Suspense> : portfolio ? <PortfolioPage /> : <NotFoundPage />}
  </SiteLayout>;
}

function SiteLayout({ children, theme, toggleTheme, resumeOnly = false }: {
  children: ReactNode; theme: Theme; toggleTheme: () => void; resumeOnly?: boolean;
}) {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);
  const [navToggle, setNavToggle] = useState(isDesktop);
  const [controlsHidden, setControlsHidden] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const isOverlayOpen = !resumeOnly && navToggle && !isDesktop;
  const closeNav = useCallback(() => {
    setNavToggle(false);
    menuButtonRef.current?.focus({ preventScroll: true });
  }, []);
  const closeNavAtSection = useCallback((id: SectionId) => {
    // The page stays inert until this commit, and inert content cannot take focus.
    flushSync(() => setNavToggle(false));
    focusSection(id);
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
    return () => document.body.classList.remove("nav-open");
  }, [isOverlayOpen]);

  useEffect(() => {
    if (!navToggle || resumeOnly) return undefined;
    const menuItems = [...document.querySelectorAll<HTMLAnchorElement>("#site-sidebar a[href]"), menuButtonRef.current]
      .filter((item): item is HTMLAnchorElement | HTMLButtonElement => item !== null);
    if (isOverlayOpen) menuItems[0]?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeNav();
      if (event.key === "Tab" && isOverlayOpen) {
        const index = menuItems.findIndex(item => item === document.activeElement);
        const next = index < 0 ? (event.shiftKey ? menuItems.length - 1 : 0) : (index + (event.shiftKey ? -1 : 1) + menuItems.length) % menuItems.length;
        event.preventDefault();
        menuItems[next]?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navToggle, isOverlayOpen, resumeOnly, closeNav]);

  return (
    <div className="App">
      {!resumeOnly && (
        <>
          <SiteNetworkStyled aria-hidden="true"><Suspense fallback={null}><Particle theme={theme} /></Suspense></SiteNetworkStyled>
          <SidebarStyled id="site-sidebar" className={navToggle ? "nav-toggle" : ""} aria-hidden={!navToggle} inert={!navToggle}>
            <Navigation onClose={isDesktop ? undefined : closeNavAtSection} isOpen={navToggle} />
          </SidebarStyled>
          {isOverlayOpen && <div className="nav-overlay" onClick={closeNav} onKeyDown={e => e.key === "Enter" && closeNav()} role="button" tabIndex={0} aria-label="Close navigation" />}
          <div className={`site-controls${controlsHidden && !isOverlayOpen ? " is-hidden" : ""}`}>
            <button className="theme-toggle-btn" onClick={toggleTheme} aria-label="Toggle theme" inert={isOverlayOpen}>
              {theme === "dark-theme" ? <LightModeIcon /> : <DarkModeIcon />}
            </button>
            <div className="ham-burger-menu">
              <IconButton ref={menuButtonRef} onClick={() => navToggle ? closeNav() : setNavToggle(true)} aria-label={navToggle ? "Close menu" : "Open menu"} aria-expanded={navToggle} aria-controls="site-sidebar">
                {navToggle ? <CloseIcon className="mobile-menu-icon" /> : <MenuIcon className="mobile-menu-icon" />}
                <MoreVertIcon className="desktop-menu-icon" />
              </IconButton>
            </div>
          </div>
        </>
      )}
      <MainContentStyled $sidebarOpen={!resumeOnly && isDesktop && navToggle} inert={isOverlayOpen}>
        <div className="lines" aria-hidden="true"><div className="line-1" /><div className="line-2" /><div className="line-3" /><div className="line-4" /></div>
        {children}
      </MainContentStyled>
    </div>
  );
}

const SiteNetworkStyled = styled.div`position: fixed; inset: 0; z-index: 2; pointer-events: none;`;
const SidebarStyled = styled.div`
  width: min(var(--sidebar-width), 85vw); position: fixed; top: 0; left: 0; height: 100vh; height: 100dvh;
  background-color: var(--sidebar-dark-color); overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); z-index: 20; border-right: 1px solid var(--border-color);
  padding-bottom: var(--safe-bottom); transform: translateX(-100%);
  &.nav-toggle { box-shadow: 4px 0 24px rgba(0, 0, 0, 0.3); }
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background-color: var(--border-color); border-radius: 10px; }
  @media (prefers-reduced-motion: reduce) { transition: none; }
`;
const MainContentStyled = styled.main<{ $sidebarOpen: boolean }>`
  position: relative; margin-left: ${({ $sidebarOpen }) => $sidebarOpen ? "var(--sidebar-width)" : "0"};
  min-height: 100vh; min-height: 100dvh; width: ${({ $sidebarOpen }) => $sidebarOpen ? "calc(100% - var(--sidebar-width))" : "100%"};
  max-width: 100%; overflow-x: clip; transition: margin-left 0.4s ease, width 0.4s ease;
  @media (prefers-reduced-motion: reduce) { transition: none; }
  .lines {
    position: absolute; min-height: 100%; width: 100%; display: flex; justify-content: space-evenly; opacity: 0.25; z-index: -1; pointer-events: none;
    .line-1, .line-2, .line-3, .line-4 { width: 1px; min-height: 100vh; min-height: 100dvh; background: linear-gradient(to bottom, transparent 0%, var(--border-color) 15%, var(--border-color) 85%, transparent 100%); }
  }
`;
