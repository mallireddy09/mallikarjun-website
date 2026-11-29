import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import SchoolIcon from "@mui/icons-material/School";
import useContentReveal from "../hooks/useContentReveal";
import type { GalleryItem, TimelineEntry } from "../types/portfolio";
import HomePage from "./HomePage";
import Skills from "../Components/Skills";
import ProjectsPage from "./ProjectsPage";
import ContactPage from "./ContactPage";
import Title from "../Components/Title";
import AnimatedSection from "../Components/AnimatedSection";
import ExternalLink from "../Components/ExternalLink";
import { CompanyLogo } from "../Components/CompanyImpactPreview";
import { SECTIONS, resolveSectionId } from "../data/sections";
import { ABOUT_PARAGRAPHS, ENGINEERING_PRINCIPLES } from "../data/profile";
import experience, { education } from "../data/experience";
import certificates, { blogs } from "../data/certification";
import { scrollToSection } from "../helper/navigation";
import { MainLayout, InnerLayout, liquidGlassSurface, liquidGlassSelected } from "../styles/shared";

function TimelineSection({ title, span, sectionTitle, icon, items }: { title: string; span: string; sectionTitle: string; icon: "work" | "school"; items: readonly TimelineEntry[] }) {
  return <MainLayout><TimelineStyled>
    <Title title={title} span={span} animated />
    <InnerLayout>
      <AnimatedSection delay={0.1}><div className="small-title u-small-title-margin"><p>{icon === "work" ? <BusinessCenterIcon /> : <SchoolIcon />}</p><h3>{sectionTitle}</h3></div></AnimatedSection>
      <div className="resume-content">
        {items.map(item => <div className="resume-item" key={`${item.year}-${item.title}-${item.company.name}`}>
          <div className="left-content"><p>{item.year}</p></div>
          <div className="right-content">
            <p className="mobile-year">{item.year}</p><h5>{item.title}</h5>
            <ExternalLink href={item.company.url} className="company-link">{item.company.logo && <CompanyLogo src={item.company.logo} />}<h6>{item.company.name}</h6></ExternalLink>
            {item.text && <p>{item.text}</p>}
          </div>
        </div>)}
      </div>
    </InnerLayout>
  </TimelineStyled></MainLayout>;
}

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
        </MainLayout></AboutStyled> : id === "experience" ? <TimelineSection title="Experience" span="experience" sectionTitle="Professional Work Experience" icon="work" items={experience} />
          : id === "projects" ? <ProjectsPage /> : id === "skills" ? <MainLayout><Skills /></MainLayout>
          : id === "certifications" ? <GallerySection title="Certifications" items={certificates} altPrefix="certification" />
          : id === "education" ? <TimelineSection title="Education" span="education" sectionTitle="Educational Qualifications" icon="school" items={education} />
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
const TimelineStyled = styled.section`
  .small-title { padding-bottom: 1.25rem; display: flex; align-items: center; p { padding-right: 1rem; color: var(--primary-color); svg { font-size: 2.5rem; } } h3 { color: var(--white-color); font-size: 1.8rem; font-weight: 700; letter-spacing: -0.01em; } }
  .u-small-title-margin { margin-top: 0.75rem; }
  .resume-content { border-left: 2px solid var(--border-color); position: relative; &::before { content: ""; position: absolute; left: -2px; top: 0; width: 2px; height: 100%; background: linear-gradient(to bottom, var(--primary-color), var(--border-color) 70%); } }
  .resume-item { display: flex; transition: all 0.3s ease; @media screen and (max-width: 768px) { flex-direction: column; } &:not(:last-child) { padding-bottom: 2.5rem; @media screen and (max-width: 480px) { padding-bottom: 2rem; } }
    .left-content { width: 35%; min-width: 8rem; padding-left: 20px; flex-shrink: 0; position: relative;
      &::before { content: ""; position: absolute; left: -10px; top: 5px; height: 15px; width: 15px; border-radius: 50%; border: 2px solid var(--primary-color); background-color: var(--background-dark-color); transition: all 0.3s ease; box-shadow: 0 0 0 3px rgba(var(--primary-color-rgb), 0.15); }
      p { display: inline-block; font-weight: 600; font-size: 0.9rem; color: var(--font-light-color); } @media screen and (max-width: 768px) { display: none; }
    }
    &:hover .left-content::before { background-color: var(--primary-color); box-shadow: 0 0 0 5px rgba(var(--primary-color-rgb), 0.25); }
    .right-content { flex: 1; padding-left: 1rem; position: relative; min-width: 0;
      .mobile-year { display: none; font-weight: 600; font-size: 0.85rem; color: var(--primary-color); margin-bottom: 0.35rem; @media screen and (max-width: 768px) { display: block; } }
      h5 { color: var(--primary-color); font-size: clamp(1.15rem, 2.5vw, 1.6rem); padding-bottom: 0.4rem; font-weight: 700; word-wrap: break-word; }
      .company-link { display: inline-flex; align-items: center; gap: 0.55rem; margin-bottom: 0.4rem; max-width: 100%; transition: transform .4s cubic-bezier(.16, 1, .3, 1); &:hover, &:focus-visible { transform: translateY(-3px); } @media(prefers-reduced-motion: reduce) { transition: none; &:hover, &:focus-visible { transform: none; } } h6 { padding-bottom: 0; font-size: clamp(1rem, 2vw, 1.2rem); transition: color 0.3s ease; word-wrap: break-word; } &:hover h6 { color: var(--primary-color); } }
      p { color: var(--font-light-color); line-height: 1.7; font-size: 0.95rem; }
      @media screen and (max-width: 768px) { padding-left: 1.5rem; &::before { content: ""; position: absolute; left: -9px; top: 8px; height: 12px; width: 12px; border-radius: 50%; border: 2px solid var(--primary-color); background-color: var(--background-dark-color); } }
    }
  }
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
