import styled from "styled-components";
import AnimatedSection from "./AnimatedSection";

export default function Title({ title, intro }: { title: string; intro?: string }) {
  return <AnimatedSection>
    <TitleStyled>
      <h2>{title}</h2>
      {intro && <p>{intro}</p>}
    </TitleStyled>
  </AnimatedSection>;
}

const TitleStyled = styled.div`
  h2 {
    position: relative; padding-bottom: .65rem; color: var(--white-color);
    font-size: clamp(1.75rem, 4vw, 2.5rem); font-weight: 800; line-height: 1.2; letter-spacing: -.02em; overflow-wrap: anywhere;
    &::after { content: ""; position: absolute; left: 0; bottom: 0; width: 3rem; height: .25rem; border-radius: 4px; background: var(--gradient-primary); }
  }
  p { max-width: 65ch; margin-top: .9rem; color: var(--font-light-color); }
`;
