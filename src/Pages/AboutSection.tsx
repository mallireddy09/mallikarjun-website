import styled from "styled-components";
import AnimatedSection from "../Components/AnimatedSection";
import Title from "../Components/Title";
import { ABOUT_PARAGRAPHS, ENGINEERING_PRINCIPLES } from "../data/profile";
import { MainLayout } from "../styles/shared";

export function AboutSection() {
  return <MainLayout>
    <Title title="About Me" />
    <AnimatedSection delay={0.1}>
      <AboutStyled>{ABOUT_PARAGRAPHS.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</AboutStyled>
    </AnimatedSection>
  </MainLayout>;
}

export function PrinciplesSection() {
  return <MainLayout>
    <Title title="Engineering Principles" intro="What I care about beyond making the job run." />
    <AnimatedSection delay={0.1}>
      <PrinciplesStyled aria-label="Engineering principles">
        {ENGINEERING_PRINCIPLES.map(({ title, text, concepts, practice }, index) => <li key={title}>
          <h3><span className="principle-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{title}</h3>
          <p>{text}</p>
          <ul className="principle-concepts" aria-label={`${title} practices`}>{concepts.map(concept => <li key={concept}>{concept}</li>)}</ul>
          {practice && <p className="principle-practice"><strong>In practice:</strong> {practice}</p>}
        </li>)}
      </PrinciplesStyled>
    </AnimatedSection>
  </MainLayout>;
}

const AboutStyled = styled.div`
  max-width: 72ch; margin-top: 1.5rem;
  p { color: var(--font-light-color); line-height: 1.8; }
  p + p { margin-top: 1.1rem; }
  p:first-child { color: var(--white-color); font-size: 1.1rem; }
`;

const PrinciplesStyled = styled.ol`
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; margin-top: 1.5rem;
  > li { min-width: 0; padding: 1.4rem; border: 1px solid var(--border-color); border-radius: 1rem; background: var(--surface-color); }
  h3 { display: flex; align-items: baseline; gap: .75rem; color: var(--white-color); font-size: 1.1rem; line-height: 1.35; }
  .principle-number { color: var(--primary-color); font-size: .85rem; font-variant-numeric: tabular-nums; }
  > li > p { margin-top: .5rem; color: var(--font-light-color); font-size: .95rem; }
  .principle-concepts { display: flex; flex-wrap: wrap; gap: .4rem; margin-top: .9rem;
    li { padding: .25rem .65rem; border: 1px solid rgba(var(--primary-color-rgb), .35); border-radius: 100px; color: var(--white-color); font-size: .8rem; }
  }
  .principle-practice { font-size: .88rem; strong { color: var(--white-color); } }
  @media (max-width: 820px) { grid-template-columns: minmax(0, 1fr); }
`;
