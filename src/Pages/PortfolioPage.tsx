import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import useContentReveal from "../hooks/useContentReveal";
import type { GalleryItem } from "../types/portfolio";
import HomePage from "./HomePage";
import CertificationsSection from "./CertificationsSection";
import Skills from "../Components/Skills";
import ProjectsPage from "./ProjectsPage";
import ContactPage from "./ContactPage";
import Title from "../Components/Title";
import AnimatedSection from "../Components/AnimatedSection";
import ExternalLink from "../Components/ExternalLink";
import OrganizationTimeline from "../Components/OrganizationTimeline";
import { SECTIONS, resolveSectionId } from "../data/sections";
import { ABOUT_PARAGRAPHS, ENGINEERING_PRINCIPLES } from "../data/profile";
import experience, { education } from "../data/experience";
import { blogs } from "../data/certification";
import { scrollToSection } from "../helper/navigation";
import { MainLayout, InnerLayout, liquidGlassSurface, liquidGlassSelected } from "../styles/shared";

function GallerySection({ title, items, altPrefix }: { title: string; items: readonly GalleryItem[]; altPrefix: string }) {
  const [selected, setSelected] = useState<number | null>(null);
  return <MainLayout>
    <Title title={title} span={title} animated />
    <InnerLayout>
      <GridGalleryStyled data-gallery={altPrefix}>
        {items.map(item => <ExternalLink key={item.id} href={item.link} aria-label={`${item.title} (opens in a new tab)`} className={`gallery-item${selected === item.id ? " is-selected" : ""}`} onClick={() => setSelected(item.id)}>
          {item.image ? <div className="image"><img src={item.image} alt="" loading="lazy" /></div> : <div className="text-card"><span className="issuer">{item.by}</span>{(item.month || item.date) && <span className="issued">{[item.month, item.date].filter(Boolean).join(" ")}</span>}</div>}
          <h3 className="title">{item.title}</h3>
        </ExternalLink>)}
      </GridGalleryStyled>
    </InnerLayout>
  </MainLayout>;
}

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
          : id === "blogs" ? <GallerySection title="Blogs" items={blogs} altPrefix="blog" /> : <ContactPage />}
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
const GridGalleryStyled = styled.div`
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; align-items: stretch;
  .gallery-item { ${liquidGlassSurface} display: flex; flex-direction: column; min-width: 0; padding: 14px; border-radius: 22px; color: var(--white-color); transition: transform .25s, border-color .25s, box-shadow .25s; &:hover, &:focus-visible, &.is-selected { ${liquidGlassSelected} } &:hover { transform: translateY(-3px); } &:active { transform: translateY(-1px) scale(.995); } }
  .image { width: 100%; aspect-ratio: 16 / 10; border-radius: 14px; overflow: hidden; background: #fff; img { display: block; width: 100%; height: 100%; object-fit: contain; } }
  .title { font-size: 17px; line-height: 1.45; font-weight: 600; color: inherit; padding: 18px 6px 8px; }
  .text-card { min-height: 130px; display: flex; flex-direction: column; justify-content: center; gap: 8px; padding: 24px 16px; border-radius: 14px; background: var(--background-light-color-2); }
  .issuer { color: var(--primary-color); font-size: 16px; font-weight: 700; } .issued { color: var(--font-light-color); font-size: 15px; }
  @media(max-width: 900px) { gap: 1.25rem; } @media(max-width: 600px) { grid-template-columns: 1fr; gap: 16px; .gallery-item { padding: 10px; } .title { padding: 16px 8px 10px; } }
  @media(prefers-reduced-motion: reduce) { .gallery-item { transition: none; } .gallery-item:hover, .gallery-item:active { transform: none; } }
`;
const PortfolioStyled = styled.div`
  width: 100%; max-width: 100%; overflow-x: clip; .scroll-reveal-pending { opacity: 0; } @media (prefers-reduced-motion: reduce) { .scroll-reveal-pending { opacity: 1; } }
  .portfolio-section { scroll-margin-top: calc(var(--fixed-chrome) + 0.75rem); position: relative; width: 100%; min-height: 0; display: flex; flex-direction: column; box-sizing: border-box; > * { flex: 0 0 auto; width: 100%; } }
  #home.portfolio-section { scroll-margin-top: 0; }
`;
