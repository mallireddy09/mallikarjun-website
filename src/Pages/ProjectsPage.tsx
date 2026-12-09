import { useState } from "react";
import styled from "styled-components";
import { MainLayout, InnerLayout } from "../styles/shared";
import Title from "../Components/Title";
import projects from "../data/projects";
import ExternalLink from "../Components/ExternalLink";
import ProjectPreview from "../Components/ProjectPreview";
import AnimatedSection from "../Components/AnimatedSection";
import type { Project } from "../types/portfolio";

const allButtons = ["All", ...new Set(projects.map(item => item.category))];

function ProjectCard({ project }: { project: Project }) {
  const { id, title, url, linkLabel, preview, type, summary, stack, flow, results } = project;
  const headingId = `project-${id}`;
  return <article className="project-card" aria-labelledby={headingId}>
    <ExternalLink className="grid-item" href={url}>
      <div className="portfolio-image">
        <ProjectPreview {...preview} />
      </div>
      <h3 id={headingId}>{title}</h3>
    </ExternalLink>
    <div className="project-body">
      <p className="project-type">{type}</p>
      <p className="simulation-note">The animated preview is a simulation with sample data, not a live {preview.kind === "finance" ? "financial account" : "flight feed"}.</p>
      <p className="project-summary">{summary}</p>
      {flow && <>
        <h4>Data flow</h4>
        <ol className="project-flow" aria-label={`${title} data flow`}>{flow.map(step => <li key={step}>{step}</li>)}</ol>
      </>}
      <h4>{flow ? "Results" : "Highlights"}</h4>
      <ul className="project-results">{results.map(item => <li key={item}>{item}</li>)}</ul>
      <ul className="project-stack" aria-label={`${title} technology stack`}>{stack.map(item => <li key={item}>{item}</li>)}</ul>
      <ExternalLink className="project-link" href={url} aria-label={`${linkLabel} (opens in a new tab)`}>{linkLabel} ↗</ExternalLink>
    </div>
  </article>;
}

export default function ProjectsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const menuItem = selectedCategory === "All" ? projects : projects.filter(item => item.category === selectedCategory);
  return (
    <MainLayout>
      <Title title="Featured Projects" intro="Personal and course projects, each linked to its public source." />
      <InnerLayout>
        <AnimatedSection delay={0.1}>
          <ButtonsStyled role="group" aria-label="Filter projects by category">
            {allButtons.map(category => (
              <button key={category} type="button" className={selectedCategory === category ? "active" : ""} aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)}>
                {category}
              </button>
            ))}
          </ButtonsStyled>
        </AnimatedSection>
        <AnimatedSection delay={0.15}>
          <MenuItemStyled>
            {menuItem.map(item => <ProjectCard key={item.id} project={item} />)}
          </MenuItemStyled>
        </AnimatedSection>
      </InnerLayout>
    </MainLayout>
  );
}

const ButtonsStyled = styled.div`
  display: flex; justify-content: flex-start; align-items: center; flex-wrap: wrap; gap: .6rem; margin: 1.5rem 0;
  button {
    min-height: 44px; border: 1px solid var(--border-color); background: transparent; padding: .5rem 1.2rem; font-size: 0.9rem;
    color: var(--font-light-color); cursor: pointer; transition: background-color .2s, border-color .2s, color .2s; border-radius: 50px; font-weight: 600;
    &.active { background: var(--cta-background); border-color: var(--cta-background); color: #fff; }
    &:hover:not(.active) { border-color: var(--primary-color); color: var(--primary-color); }
    &:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
  }
  @media(prefers-reduced-motion: reduce) { button { transition: none; } }
`;
const MenuItemStyled = styled.div`
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 1.5rem; padding: .5rem 0 1.5rem;
  .project-card { display: flex; flex-direction: column; min-width: 0; overflow: hidden; border: 1px solid var(--border-color); border-radius: 20px; background: var(--surface-color); }
  .grid-item { display: flex; flex-direction: column; min-width: 0; color: var(--white-color); }
  .grid-item:focus-visible { outline-offset: -3px; }
  .portfolio-image { position: relative; overflow: hidden; aspect-ratio: 3 / 2; }
  h3 { margin: 0; padding: 20px 24px 0; font-size: clamp(20px, 2vw, 26px); line-height: 1.3; font-weight: 700; color: inherit; }
  .grid-item:hover h3, .grid-item:focus-visible h3 { color: var(--primary-color); }
  .project-body { display: grid; gap: .75rem; padding: 10px 24px 24px; font-size: .95rem; }
  .project-type { color: var(--primary-color); font-weight: 700; font-size: .85rem; }
  .simulation-note { color: var(--font-light-color); font-size: .8rem; }
  .project-summary { color: var(--font-light-color); }
  h4 { margin-top: .25rem; color: var(--white-color); font-size: .8rem; letter-spacing: .08em; text-transform: uppercase; }
  .project-flow { display: grid; gap: .35rem; counter-reset: step;
    li { position: relative; padding: .45rem .75rem .45rem 2.1rem; border: 1px solid var(--border-color); border-radius: 10px; color: var(--white-color); font-size: .88rem; counter-increment: step; }
    li::before { content: counter(step); position: absolute; left: .7rem; top: .45rem; color: var(--primary-color); font-weight: 800; }
  }
  .project-results { display: grid; gap: .4rem; color: var(--font-light-color);
    li { position: relative; padding-left: 1rem; } li::before { content: ""; position: absolute; left: 0; top: .65em; width: .35rem; height: .35rem; border-radius: 50%; background: var(--primary-color); }
  }
  .project-stack { display: flex; flex-wrap: wrap; gap: .4rem;
    li { padding: .25rem .7rem; border: 1px solid rgba(var(--primary-color-rgb), .35); border-radius: 100px; color: var(--white-color); font-size: .8rem; }
  }
  .project-link { justify-self: start; display: inline-flex; align-items: center; min-height: 44px; color: var(--primary-color); font-weight: 700; text-decoration: underline; text-underline-offset: 4px; }
  @media(max-width: 900px) { grid-template-columns: 1fr; gap: 1.25rem; }
  @media(max-width: 600px) { h3 { padding: 18px 18px 0; } .project-body { padding: 8px 18px 20px; } }
`;
