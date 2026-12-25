import type { Theme, ThemeProps } from "./types/portfolio";
import { lazy, Suspense, useState, useEffect, useRef, useCallback, type ComponentType, type ReactNode } from "react";
import styled, { css } from "styled-components";
import { Route, Routes } from "react-router-dom";
import Navigation from "./Components/Navigation";
import PortfolioPage from "./Pages/PortfolioPage";
import ResumePage from "./Pages/ResumePage";
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from "./Components/ui/Icons";
import { PROFILE } from "./data/profile";
import { SectionAlignmentProvider } from "./helper/navigation";
import useFocusTrap from "./hooks/useFocusTrap";
import useMediaQuery from "./hooks/useMediaQuery";
import { DESKTOP_QUERY } from "./styles/media";

const Particle = lazy<ComponentType<ThemeProps>>(() => import("./Components/Particle").catch((error: unknown) => {
  // An unavailable decorative chunk must not unmount navigation or portfolio content.
  console.error("Could not load the particle background", error);
  return { default: () => null };
}));

export default function App() {
  const [theme, setTheme] = useState<Theme>("dark-theme");
  useEffect(() => {
    document.documentElement.classList.remove("dark-theme", "light-theme");
    document.documentElement.classList.add(theme);
  }, [theme]);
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
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [navToggle, setNavToggle] = useState(false);
  const [controlsHidden, setControlsHidden] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const isNavVisible = !resumeOnly && (isDesktop || navToggle);
  const isOverlayOpen = !resumeOnly && navToggle && !isDesktop;
  const closeNav = useCallback(() => {
    setNavToggle(false);
    menuButtonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    setNavToggle(false);
  }, [isDesktop]);

  useEffect(() => {
    if (isDesktop || resumeOnly) {
      setControlsHidden(false);
      return undefined;
    }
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
  }, [isDesktop, resumeOnly]);

  useEffect(() => {
    document.body.classList.toggle("nav-open", isOverlayOpen);
    if (isOverlayOpen) document.querySelector<HTMLElement>("#site-nav a[href]")?.focus();
    return () => document.body.classList.remove("nav-open");
  }, [isOverlayOpen]);

  const getDrawerItems = useCallback(
    () => [...document.querySelectorAll<HTMLElement>("#site-nav a[href], .site-controls button")],
    [],
  );
  useFocusTrap({ active: isOverlayOpen, getItems: getDrawerItems, onEscape: closeNav });

  const themeButton = (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      aria-pressed={theme === "light-theme"}
      aria-description={theme === "light-theme" ? "Light theme active" : "Dark theme active"}
    >
      {theme === "dark-theme" ? <SunIcon /> : <MoonIcon />}
    </button>
  );

  return <div className="App">
    {!resumeOnly && (
      <div role={isOverlayOpen ? "dialog" : undefined} aria-modal={isOverlayOpen || undefined}
        aria-label={isOverlayOpen ? "Site navigation" : undefined}>
        {!isOverlayOpen && <a className="skip-link" href="#main-content">Skip to content</a>}
        <SiteNetworkStyled aria-hidden="true">
          <Suspense fallback={null}><Particle theme={theme} /></Suspense>
        </SiteNetworkStyled>
        <NavShellStyled
          as={isDesktop ? "header" : "div"}
          id="site-nav"
          $horizontal={isDesktop}
          className={isDesktop ? "site-topbar" : navToggle ? "nav-toggle" : ""}
          aria-hidden={!isNavVisible}
          inert={!isNavVisible}
        >
          <Navigation
            orientation={isDesktop ? "horizontal" : "vertical"}
            onClose={isDesktop ? undefined : closeNav}
            isOpen={isNavVisible}
            trailingControls={isDesktop ? themeButton : undefined}
          />
        </NavShellStyled>
        {isOverlayOpen && <button type="button" className="nav-overlay" onClick={closeNav} tabIndex={-1} aria-label="Close navigation" />}
        {!isDesktop && (
          <div className={`site-controls${controlsHidden && !isOverlayOpen ? " is-hidden" : ""}`}>
            {themeButton}
            <div className="ham-burger-menu">
              <button type="button" ref={menuButtonRef} onClick={() => navToggle ? closeNav() : setNavToggle(true)} aria-label={navToggle ? "Close menu" : "Open menu"} aria-expanded={navToggle} aria-controls="site-nav">
                {navToggle ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        )}
      </div>
    )}
    <MainContentStyled id="main-content" tabIndex={-1} inert={isOverlayOpen}>
      <div className="lines" aria-hidden="true"><div className="line-1" /><div className="line-2" /><div className="line-3" /><div className="line-4" /></div>
      {children}
    </MainContentStyled>
    {!resumeOnly && isDesktop && (
      <SiteFooterStyled>
        <p>&copy; {new Date().getFullYear()} {PROFILE.name}</p>
      </SiteFooterStyled>
    )}
  </div>;
}

const SiteNetworkStyled = styled.div`position: fixed; inset: 0; z-index: 2; pointer-events: none;`;
const NavShellStyled = styled.div<{ $horizontal: boolean }>`
  z-index: 20;
  ${({ $horizontal }) => $horizontal ? css`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: calc(var(--topbar-height) + var(--safe-top));
    padding-top: var(--safe-top);
    background-color: var(--surface-topbar);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--border-subtle);
    transform: translateX(0);
  ` : css`
    overscroll-behavior: contain;
    scroll-padding-block: 0.5rem;
    width: min(var(--sidebar-width), 85vw);
    position: fixed;
    top: 0;
    left: 0;
    height: 100dvh;
    background-color: var(--surface-sidebar);
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
    transition: transform 0.35s var(--ease-out);
    border-right: 1px solid var(--border-subtle);
    padding-bottom: var(--safe-bottom);
    transform: translateX(-100%);
    box-shadow: var(--shadow-panel);
    &::-webkit-scrollbar { width: 4px; }
    &::-webkit-scrollbar-thumb { background-color: var(--border-subtle); border-radius: 8px; }
  `}
`;
const MainContentStyled = styled.main`
  position: relative;
  margin-left: 0;
  min-height: 100dvh;
  width: 100%;
  max-width: 100%;
  overflow-x: clip;
  .lines {
    position: absolute; min-height: 100%; width: 100%; display: flex; justify-content: space-evenly; opacity: 0.25; z-index: -1; pointer-events: none;
    .line-1, .line-2, .line-3, .line-4 { width: 1px; min-height: 100dvh; background: linear-gradient(to bottom, transparent 0%, var(--border-subtle) 15%, var(--border-subtle) 85%, transparent 100%); }
  }
`;
const SiteFooterStyled = styled.footer`
  width: 100%;
  border-top: 1px solid var(--border-subtle);
  text-align: center;
  padding: 20px 24px calc(20px + var(--safe-bottom));
  font-size: 0.875rem;
  color: var(--ink-secondary);
`;
