import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import useContentReveal from "../hooks/useContentReveal";
import HomePage from "./HomePage";
import CertificationsSection from "./CertificationsSection";
import Skills from "../Components/Skills";
import ProjectsPage from "./ProjectsPage";
import ContactPage from "./ContactPage";
import Title from "../Components/Title";
import AnimatedSection from "../Components/AnimatedSection";
import OrganizationTimeline from "../Components/OrganizationTimeline";
import { SECTIONS, resolveSectionId } from "../data/sections";
import { ABOUT_PARAGRAPHS, ENGINEERING_PRINCIPLES } from "../data/profile";
import experience, { education } from "../data/experience";
import { scrollToSection } from "../helper/navigation";
import { MainLayout, liquidGlassSurface, liquidGlassSelected } from "../styles/shared";

export function pathToSectionId(pathname: string) {
  if (!pathname || pathname === "/") return "home";
  return pathname.replace(/^\//, "").split("/")[0] || "home";
}

export default function PortfolioPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useContentReveal(contentRef);
  const location = useLocation(), navigate = useNavigate();

  useEffect(() => {
    const isLegacyRoute = location.pathname !== "/";
    const rawId = location.hash.slice(1) || (isLegacyRoute ? pathToSectionId(location.pathname) : "");
    const id = resolveSectionId(rawId);
    if (!id) return undefined;
    let cancelled = false;
    const initialHash = window.location.hash;
    let frame = window.requestAnimationFrame(() => {
      void (document.fonts?.ready ?? Promise.resolve()).then(() => {
        if (cancelled) return;
        frame = window.requestAnimationFrame(() => {
          if (cancelled || window.location.hash !== initialHash) return;
          if (scrollToSection(id, { updateHash: false }) && (isLegacyRoute || rawId !== id)) {
            navigate({ pathname: "/", search: location.search, hash: `#${id}` }, { replace: true });
          }
        });
      });
    });
    return () => { cancelled = true; window.cancelAnimationFrame(frame); };
  }, [location.pathname, location.hash, location.search, navigate]);

  return (
    <PortfolioStyled ref={contentRef}>
      {SECTIONS.map(({ id }) => <section key={id} id={id} className="portfolio-section">
        {id === "home" ? <HomePage /> : id === "about" ? <AboutStyled><MainLayout>
          <Title title="About Me" span="About Me" animated />
          <AnimatedSection delay={0.1}><div className="about-grid">
            <div className="about-narrative"><h3>Building high-scale data platforms &amp; intelligent systems</h3>{ABOUT_PARAGRAPHS.map(p => <p key={p}>{p}</p>)}</div>
            <aside className="highlights-card" aria-labelledby="highlights-title">
              <h3 id="highlights-title">The Engineer Behind the Pipelines</h3><p className="principles-intro">What I care about beyond making the job run.</p>
              <ol className="principles-list">{ENGINEERING_PRINCIPLES.map(({ title, text }, i) => <li key={title}><h4><span className="principle-number">{String(i + 1).padStart(2, "0")} / </span>{title}</h4><p>{text}</p></li>)}</ol>
            </aside>
          </div></AnimatedSection>
        </MainLayout></AboutStyled> : id === "experience" ? <OrganizationTimeline title="Experience" listLabel="Employers" groups={experience} highlightFirst />
          : id === "projects" ? <ProjectsPage /> : id === "skills" ? <MainLayout><Skills /></MainLayout>
          : id === "certifications" ? <CertificationsSection />
          : id === "education" ? <OrganizationTimeline title="Education" listLabel="Schools" groups={education} />
          : <ContactPage />}
      </section>)}
    </PortfolioStyled>
  );
}

const AboutStyled = styled.section`
  min-height: 100%; height: 100%; display: flex; flex-direction: column; > div { flex: 1; }
  .about-grid { margin-top: 1.5rem; display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); align-items: start; gap: 2rem; }
  .about-narrative { min-width: 0; h3 { font-size: clamp(1.3rem, 2.2vw, 1.75rem); line-height: 1.4; color: var(--white-color); } p { margin-top: 1.25rem; text-align: left; line-height: 1.8; color: var(--font-light-color); font-size: 0.95rem; } }
  .highlights-card { ${liquidGlassSurface} ${liquidGlassSelected} position: relative; padding: clamp(1.25rem, 2vw, 1.75rem); border-radius: 24px; min-width: 0;
    h3 { font-size: clamp(1.2rem, 1.8vw, 1.5rem); line-height: 1.35; color: var(--white-color); letter-spacing: -.02em; }
    .principles-intro { margin-top: .6rem; color: var(--font-light-color); font-size: .85rem; line-height: 1.6; }
    .principles-list { display: grid; gap: 0; margin: 1.5rem 0 0; padding: 0; list-style: none; }
    li { padding: 1.1rem 0; border-top: 1px solid rgba(var(--primary-color-rgb), .2); min-width: 0; &:last-child { padding-bottom: 0; } }
    h4 { font-size: .72rem; font-weight: 700; line-height: 1.65; letter-spacing: .055em; text-transform: uppercase; color: var(--white-color); }
    .principle-number { color: var(--primary-color); white-space: nowrap; } li p { margin-top: .5rem; color: var(--font-light-color); font-size: .88rem; line-height: 1.7; }
  }
  @media screen and (max-width: 900px) { .about-grid { grid-template-columns: minmax(0, 1fr); gap: 1.5rem; } }
  @media screen and (max-width: 480px) { .highlights-card { padding: 1.25rem; } }
`;
const PortfolioStyled = styled.div`
  width: 100%; max-width: 100%; overflow-x: clip; .scroll-reveal-pending { opacity: 0; } @media (prefers-reduced-motion: reduce) { .scroll-reveal-pending { opacity: 1; } }
  .portfolio-section { scroll-margin-top: calc(var(--fixed-chrome) + 0.75rem); position: relative; width: 100%; min-height: 0; display: flex; flex-direction: column; box-sizing: border-box; > * { flex: 0 0 auto; width: 100%; } }
  #home.portfolio-section { scroll-margin-top: 0; }
`;
