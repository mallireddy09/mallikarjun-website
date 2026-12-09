import { useLayoutEffect, useRef } from "react";
import { createPath, useNavigationType } from "react-router-dom";
import styled from "styled-components";
import useContentReveal from "../hooks/useContentReveal";
import HomePage from "./HomePage";
import CertificationsSection from "./CertificationsSection";
import Skills from "../Components/Skills";
import ProjectsPage from "./ProjectsPage";
import ContactPage from "./ContactPage";
import Timeline from "../Components/Timeline";
import { AboutSection, PrinciplesSection } from "./AboutSection";
import { SECTIONS, pathToSectionId, resolveSectionId, type SectionId } from "../data/sections";
import experience, { education } from "../data/experience";
import { scrollToSection, useAlignedSectionNavigation } from "../helper/navigation";
import { MainLayout } from "../styles/shared";

const SECTION_CONTENT: Record<SectionId, () => React.JSX.Element> = {
  home: HomePage,
  about: AboutSection,
  principles: PrinciplesSection,
  experience: () => <Timeline title="Professional Experience" listLabel="Professional experience" entries={experience} />,
  skills: () => <MainLayout><Skills /></MainLayout>,
  projects: ProjectsPage,
  certifications: CertificationsSection,
  education: () => <Timeline title="Education" listLabel="Education" entries={education} />,
  contact: ContactPage,
};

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
      {SECTIONS.map(({ id }) => {
        const Content = SECTION_CONTENT[id];
        return <section key={id} id={id} className="portfolio-section"><Content /></section>;
      })}
    </PortfolioStyled>
  );
}

const PortfolioStyled = styled.div`
  width: 100%; max-width: 100%; overflow-x: clip; .scroll-reveal-pending { opacity: 0; } @media (prefers-reduced-motion: reduce) { .scroll-reveal-pending { opacity: 1; } }
  .portfolio-section { scroll-margin-top: calc(var(--fixed-chrome) + 0.75rem); position: relative; width: 100%; min-height: 0; display: flex; flex-direction: column; box-sizing: border-box; > * { flex: 0 0 auto; width: 100%; } }
  #home.portfolio-section { scroll-margin-top: 0; }
  .portfolio-section:focus { outline: none; }
`;
