import type { ComponentType, SVGProps } from "react";
import styled from "styled-components";
import AnimatedSection from "../Components/AnimatedSection";
import PrimaryButton from "../Components/PrimaryButton";
import {
  LayoutInterfaceIcon,
  PulseIcon,
  ResilienceIcon,
  ShieldIcon,
} from "../Components/ui/Icons";
import {
  ABOUT_CTA,
  ABOUT_HEADING,
  ABOUT_LEAD,
  ABOUT_PARAGRAPHS,
  ABOUT_SUBTITLE,
  ENGINEERING_PRINCIPLES,
  ENGINEERING_PRINCIPLES_HEADING,
  type EngineeringPrincipleIcon,
} from "../data/profile";
import { MainLayout } from "../styles/shared";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const PRINCIPLE_ICONS: Record<EngineeringPrincipleIcon, IconComponent> = {
  shield: ShieldIcon,
  resilience: ResilienceIcon,
  pulse: PulseIcon,
  interface: LayoutInterfaceIcon,
};

export default function AboutSection() {
  return (
    <AboutStyled>
      <MainLayout>
        <div className="about-container">
          <AnimatedSection>
            <div className="about-grid">
              <div className="about-narrative">
                <header className="about-header">
                  <h2>{ABOUT_HEADING}</h2>
                  <p className="about-subtitle">{ABOUT_SUBTITLE}</p>
                </header>
                <p className="about-lead">
                  {ABOUT_LEAD.map(({ text, accent }) =>
                    accent ? <span key={text} className="about-highlight">{text}</span> : text,
                  )}
                </p>
                {ABOUT_PARAGRAPHS.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                <div className="about-cta">
                  <PrimaryButton title={ABOUT_CTA.label} href={ABOUT_CTA.href} />
                </div>
              </div>
              <aside className="highlights-card" aria-labelledby="highlights-title">
                <h3 id="highlights-title">{ENGINEERING_PRINCIPLES_HEADING}</h3>
                <ol className="principles-list">
                  {ENGINEERING_PRINCIPLES.map(({ icon, title, text }) => {
                    const PrincipleIcon = PRINCIPLE_ICONS[icon];
                    return (
                      <li key={title}>
                        <span className="principle-icon" aria-hidden="true"><PrincipleIcon /></span>
                        <div className="principle-copy">
                          <h4>{title}</h4>
                          <p>{text}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </aside>
            </div>
          </AnimatedSection>
        </div>
      </MainLayout>
    </AboutStyled>
  );
}

const AboutStyled = styled.div`
  --about-accent: var(--accent-ink);
  --about-panel: var(--surface-panel);
  --about-border: var(--border-panel);

  min-height: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  > div { flex: 1; }

  .about-container {
    container: about-section / inline-size;
    min-width: 0;
  }

  .about-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    align-items: stretch;
    gap: clamp(28px, 4vw, 56px);
  }

  .about-header {
    min-width: 0;
    h2 {
      font-size: clamp(1.75rem, 2.75vw, 2.45rem);
      font-weight: 700;
      line-height: 1.16;
      letter-spacing: -0.025em;
      color: var(--ink-primary);
    }
  }

  .about-subtitle {
    margin-top: 10px;
    font-size: clamp(0.98rem, 1.25vw, 1.08rem);
    line-height: 1.5;
    color: var(--ink-secondary);
    max-width: 52ch;
  }

  .about-narrative {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-width: 0;

    > p:not(.about-lead) {
      margin-top: 18px;
      text-align: left;
      line-height: 1.7;
      color: var(--ink-secondary);
      font-size: clamp(0.95rem, 1.1vw, 1.02rem);
      max-width: 50ch;
    }
  }

  .about-lead {
    margin-top: 24px;
    font-size: clamp(1.12rem, 1.55vw, 1.35rem);
    font-weight: 600;
    line-height: 1.45;
    letter-spacing: -0.015em;
    color: var(--ink-primary);
    max-width: 42ch;
  }

  .about-highlight {
    color: var(--about-accent);
    font-weight: 700;
  }

  .about-cta {
    margin-top: auto;
    padding-top: 24px;
  }

  .principle-copy {
    min-width: 0;
  }

  .highlights-card {
    position: relative;
    display: flex;
    flex-direction: column;
    padding: clamp(22px, 2.4vw, 30px);
    border-radius: var(--radius-lg);
    border: 1px solid var(--about-border);
    background-color: var(--about-panel);
    min-width: 0;
    overflow-wrap: break-word;

    h3 {
      font-size: clamp(1.18rem, 1.75vw, 1.375rem);
      font-weight: 700;
      line-height: 1.3;
      color: var(--ink-primary);
      letter-spacing: -0.015em;
    }

    .principles-list {
      flex: 1;
      display: grid;
      align-content: space-between;
      gap: 0;
      margin: 18px 0 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: start;
      gap: 14px;
      padding: 16px 0;
      border-top: 1px solid var(--about-border);
      min-width: 0;
      &:last-child { padding-bottom: 0; }
    }

    h4 {
      font-size: 0.96rem;
      font-weight: 700;
      line-height: 1.35;
      color: var(--ink-primary);
    }

    li p {
      margin-top: 4px;
      color: var(--ink-secondary);
      font-size: 0.9rem;
      line-height: 1.55;
    }
  }

  .principle-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--about-accent);
    margin-top: 2px;
    flex: none;
    svg { width: 20px; height: 20px; }
  }

  @container about-section (max-width: 52rem) {
    .about-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 28px;
    }

    .about-cta {
      margin-top: 0;
    }
  }

  @container about-section (max-width: 24rem) {
    .highlights-card {
      padding: 18px;
    }

    .highlights-card li {
      gap: 12px;
      padding: 14px 0;
    }

    .highlights-card :is(h4, p) {
      overflow-wrap: anywhere;
    }
  }

  @container about-section (max-width: 20rem) {
    .highlights-card li {
      grid-template-columns: minmax(0, 1fr);
      gap: 6px;
    }
  }
`;
