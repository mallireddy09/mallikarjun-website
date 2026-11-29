import { useState } from "react";
import styled from "styled-components";
import { MainLayout, InnerLayout } from "../styles/shared";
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
      <Title title="Projects" span="projects" animated />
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
              <ExternalLink className="grid-item" key={item.id} href={item.store || item.github || item.demo} aria-label={`${item.title} (opens in a new tab)`}>
                <div className="portfolio-image">
                  {item.preview ? <ProjectPreview kind={item.preview} image={item.image} /> : <img src={item.image} alt="" loading="lazy" />}
                </div>
                <h3>{item.title}</h3>
              </ExternalLink>
            ))}
          </MenuItemStyled>
        </AnimatedSection>
      </InnerLayout>
    </MainLayout>
  );
}

const ButtonsStyled = styled.div`
  display: flex; justify-content: center; align-items: center; flex-wrap: wrap; width: 90%; margin: 2.4rem auto;
  button {
    outline: none; border: 1px solid var(--border-color); background: transparent; padding: .5rem 1.2rem; font-size: 0.9rem;
    color: var(--font-light-color); cursor: pointer; transition: all .3s cubic-bezier(0.16, 1, 0.3, 1); margin-bottom: .6rem; border-radius: 50px; font-weight: 500;
    &.active { background: var(--gradient-primary); border-color: transparent; color: #fff; box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.3); }
    &:hover:not(.active) { border-color: var(--primary-color); color: var(--primary-color); }
    &:not(:last-child) { margin-right: .6rem; }
  }
`;
const MenuItemStyled = styled.div`
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; padding: 1.5rem 0;
  .grid-item { display: flex; flex-direction: column; min-width: 0; overflow: hidden; border-radius: 20px; background: var(--background-dark-grey); color: var(--white-color); transition: transform .25s ease; }
  .grid-item:hover, .grid-item:focus-visible { transform: translateY(-4px); }
  .portfolio-image { position: relative; overflow: hidden; aspect-ratio: 3 / 2; }
  .portfolio-image > img { display: block; width: 100%; height: 100%; object-fit: cover; }
  h3 { margin: 0; padding: 22px 24px 26px; font-size: clamp(20px, 2vw, 28px); line-height: 1.3; font-weight: 700; color: inherit; }
  @media(max-width: 600px) { grid-template-columns: 1fr; gap: 1.25rem; padding: 1rem 0; h3 { padding: 20px; } }
  @media(prefers-reduced-motion: reduce) { .grid-item { transition: none; } .grid-item:hover, .grid-item:focus-visible, .grid-item:hover img, .grid-item:focus-visible img { transform: none; } }
`;
