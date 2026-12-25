import { useState } from "react";
import styled from "styled-components";
import { MainLayout, InnerLayout, panelSurface } from "../styles/shared";
import Title from "../Components/Title";
import projects from "../data/projects";
import ExternalLink from "../Components/ExternalLink";
import ProjectPreview from "../Components/ProjectPreview";
import AnimatedSection from "../Components/AnimatedSection";

const allButtons = ["All", ...new Set(projects.map(item => item.category))];

export default function ProjectsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const menuItem = selectedCategory === "All" ? projects : projects.filter(item => item.category === selectedCategory);
  return (
    <MainLayout>
      <Title title="Projects" />
      <InnerLayout>
        <AnimatedSection delay={0.1}>
          <ButtonsStyled>
            {allButtons.map(category => (
              <button key={category} type="button" className={selectedCategory === category ? "active" : ""} aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)}>
                {category}
              </button>
            ))}
          </ButtonsStyled>
        </AnimatedSection>
        <AnimatedSection delay={0.15}>
          <MenuItemStyled>
            {menuItem.map(item => (
              <ExternalLink className="grid-item" key={item.id} href={item.url}>
                <div className="portfolio-image">
                  <ProjectPreview {...item.preview} />
                </div>
                <h3>{item.title}</h3>
                <span className="visually-hidden">(opens in a new tab)</span>
              </ExternalLink>
            ))}
          </MenuItemStyled>
        </AnimatedSection>
      </InnerLayout>
    </MainLayout>
  );
}

const ButtonsStyled = styled.div`
  display: flex; justify-content: flex-start; align-items: center; flex-wrap: wrap; gap: 8px; margin: 16px 0 24px;
  button {
    min-height: 44px; max-width: 100%; border: 1px solid var(--border-subtle); background-color: transparent;
    padding: 8px 16px; font-size: 0.9rem; color: var(--ink-secondary); cursor: pointer;
    transition: background-color 0.2s var(--ease-out), border-color 0.2s var(--ease-out), color 0.2s var(--ease-out);
    border-radius: var(--radius-md); font-weight: 500;
    &.active { background-color: var(--accent); border-color: var(--accent); color: var(--ink-on-accent); font-weight: 600; }
    &:focus-visible { outline-offset: 3px; }
    &:hover:not(.active) { border-color: var(--accent-border); color: var(--ink-primary); background-color: var(--surface-raised); }
    &:active { transform: scale(0.98); }
  }
  @media (prefers-reduced-motion: reduce) {
    button { transition: none; &:active { transform: none; } }
  }
`;
const MenuItemStyled = styled.div`
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; padding: 8px 0 16px;
  .grid-item {
    ${panelSurface}
    display: flex; flex-direction: column; min-width: 0; overflow: hidden;
    border-radius: var(--radius-lg);
    color: var(--ink-primary);
    transition: border-color 0.2s var(--ease-out), background-color 0.2s var(--ease-out);
  }
  .grid-item:hover, .grid-item:focus-visible { border-color: var(--accent-border); }
  .portfolio-image { position: relative; flex: 1 1 auto; overflow: hidden; }
  h3 { margin: 0; padding: 20px 24px 24px; font-size: clamp(1.25rem, 2vw, 1.5rem); line-height: 1.3; font-weight: 600; color: inherit; }
  @media (max-width: 600px) { grid-template-columns: 1fr; gap: 20px; padding: 8px 0; h3 { padding: 16px 20px 20px; } }
  @media (prefers-reduced-motion: reduce) { .grid-item { transition: none; } }
`;
