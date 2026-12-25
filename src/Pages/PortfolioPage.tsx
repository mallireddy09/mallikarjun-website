import { useLayoutEffect, useRef, type ReactNode } from "react";
import { createPath, useNavigationType } from "react-router-dom";
import styled from "styled-components";
import useContentReveal from "../hooks/useContentReveal";
import HomePage from "./HomePage";
import AboutSection from "./AboutSection";
import CredentialsSection from "./CredentialsSection";
import Skills from "../Components/Skills";
import ProjectsPage from "./ProjectsPage";
import ContactPage from "./ContactPage";
import OrganizationTimeline from "../Components/OrganizationTimeline";
import { SECTIONS, resolveSectionId, type SectionId } from "../data/sections";
import experience from "../data/experience";
import { scrollToSection, useAlignedSectionNavigation } from "../helper/navigation";
import { MainLayout } from "../styles/shared";

const SECTION_VIEWS: Record<SectionId, () => ReactNode> = {
  home: () => <HomePage />,
  about: () => <AboutSection />,
  experience: () => <OrganizationTimeline title="Experience" listLabel="Employers" groups={experience} compact />,
  skills: () => <MainLayout><Skills /></MainLayout>,
  projects: () => <ProjectsPage />,
  credentials: () => <CredentialsSection />,
  contact: () => <ContactPage />,
};

export function pathToSectionId(pathname: string) {
  if (!pathname || pathname === "/") return "home";
  return pathname.replace(/^\//, "").split("/")[0] || "home";
}

function RouteSectionAlignment() {
  const { alignment, location, replaceAlignedSection } = useAlignedSectionNavigation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    const completed = alignment.current;
    if (completed && completed.sourceKey !== location.key) {
      alignment.current = null;
      // Only consume a matching replacement; a later back/forward visit must realign.
      if (navigationType === "REPLACE" && completed.destination === createPath(location)) return;
    }

    const isLegacyRoute = location.pathname !== "/";
    if (!isLegacyRoute && !location.hash && navigationType === "PUSH") {
      window.scrollTo(0, 0);
      return;
    }
    const rawId = location.hash.slice(1) || (isLegacyRoute ? pathToSectionId(location.pathname) : "");
    const id = resolveSectionId(rawId);
    if (!id) return;
    let cancelled = false;
    const initialUrl = window.location.href;
    let frame = window.requestAnimationFrame(() => {
      void (document.fonts?.ready ?? Promise.resolve()).then(() => {
        if (cancelled) return;
        frame = window.requestAnimationFrame(() => {
          // An immediate jump or browser URL change can precede the Router commit.
          if (cancelled || alignment.current || window.location.href !== initialUrl) return;
          if (scrollToSection(id, { updateHash: false }) && (isLegacyRoute || rawId !== id)) {
            replaceAlignedSection(id);
          }
        });
      });
    });
    return () => { cancelled = true; window.cancelAnimationFrame(frame); };
  }, [alignment, location, navigationType, replaceAlignedSection]);
  return null;
}

export default function PortfolioPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useContentReveal(contentRef);

  return (
    <PortfolioStyled ref={contentRef}>
      <RouteSectionAlignment />
      {SECTIONS.map(({ id }) => <section key={id} id={id} className="portfolio-section">
        {SECTION_VIEWS[id]()}
      </section>)}
    </PortfolioStyled>
  );
}

const PortfolioStyled = styled.div`
  width: 100%; max-width: 100%; overflow-x: clip;
  .scroll-reveal-pending { opacity: 0; }
  @media (prefers-reduced-motion: reduce) { .scroll-reveal-pending { opacity: 1; } }
  .portfolio-section { scroll-margin-top: calc(var(--fixed-chrome) + 0.75rem); position: relative; width: 100%; min-height: 0; display: flex; flex-direction: column; box-sizing: border-box; > * { flex: 0 0 auto; width: 100%; } }
  #home.portfolio-section { scroll-margin-top: 0; }
`;
