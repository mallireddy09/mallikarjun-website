import styled from "styled-components";
import PrimaryButton from "../Components/PrimaryButton";
import { PROFILE, HERO_ROLE, HERO_SUMMARY, PAST_IMPACT, RESUME_ICON, SOCIAL_LINKS } from "../data/profile";
import ExternalLink from "../Components/ExternalLink";
import ProfileLinkPreview from "../Components/ProfileLinkPreview";
import CompanyImpactPreview from "../Components/CompanyImpactPreview";
import LiveDataPipeline from "../Components/LiveDataPipeline";
import { DRAWER_MEDIA } from "../styles/media";

export default function HomePage() {
  return <HomePageStyled>
    <div className="hero-content"><div className="typography">
      <div className="hero-main">
        <div className="hero-intro">
          <h1>{PROFILE.name}</h1>
          <div className="hero-roles">{HERO_ROLE}</div>
          <p>{HERO_SUMMARY}</p>
          <div className="social">
            <div className="icons">
              {SOCIAL_LINKS.map(({ key, href, label, image, className, preview }) => (
                <ProfileLinkPreview key={key} label={label} href={href} {...preview}>
                  <ExternalLink href={href} aria-label={label} className={className}><img className="social-art" src={image} alt="" width="36" height="36" /></ExternalLink>
                </ProfileLinkPreview>
              ))}
            </div>
            <div className="hero-actions">
              <PrimaryButton title="Resume" iconSrc={RESUME_ICON} preview={{ kind: "resume" }} />
            </div>
          </div>
        </div>
        <LiveDataPipeline />
      </div>
      <div className="impact-bar" role="group" aria-label="Engineering impact at">
        <span className="impact-label">Engineering impact at</span>
        <ul>{PAST_IMPACT.map(company => <li key={company.name}><CompanyImpactPreview company={company} /></li>)}</ul>
      </div>
    </div></div>
  </HomePageStyled>;
}

const HomePageStyled = styled.header`
  width: 100%; min-height: 100dvh; display: flex; align-items: center; position: relative; overflow: hidden;
  .hero-main { position: relative; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); align-items: stretch; gap: 32px; }
  .hero-intro { min-width: 0; }
  .hero-art { position: absolute; right: 0; top: 0; height: 100%; width: auto; aspect-ratio: 600 / 468; max-width: calc((100% - 32px) * 0.45); }
  .icons .social-art { display: block; width: 32px; height: 32px; object-fit: contain; }
  @media (max-width: 700px) {
    .hero-main { grid-template-columns: minmax(0, 1fr); gap: 24px; }
    .hero-art { position: relative; right: auto; top: auto; width: min(100%, 360px); max-width: 100%; height: auto; aspect-ratio: 600 / 468; justify-self: center; }
  }
  .typography {
    position: relative; min-width: 0; max-width: 100%; margin: 0; line-height: 1.5; z-index: 1;
    h1 { font-size: clamp(2.25rem, 4.2vw, 3.75rem); margin-bottom: 12px; color: var(--ink-primary); }
    .hero-roles {
      font-size: clamp(1.15rem, 2.2vw, 1.5rem); color: var(--accent-ink); font-weight: 500; margin-bottom: 16px;
      overflow-wrap: anywhere;
    }
    p { max-width: min(100%, 52ch); color: var(--ink-secondary); @media screen and (max-width: 502px) { font-size: 0.95rem; } }
    .social {
      display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 24px;
      .hero-actions {
        display: flex; flex-wrap: wrap; gap: 8px;
        a {
          gap: 10px; padding: 8px 18px 8px 12px;
          border-color: var(--border-subtle); background-color: var(--surface-raised); color: var(--ink-primary);
          img { width: 28px; height: 28px; }
          &:hover, &:focus-visible { opacity: 1; border-color: var(--accent-border); background-color: var(--surface-accent-tint); color: var(--accent-ink); }
        }
      }
      a { display: inline-flex; align-items: center; }
      .icons {
        display: flex; align-items: center; gap: 8px;
        .icon {
          border: 1px solid var(--border-subtle); background-color: var(--surface-raised);
          display: flex; align-items: center; justify-content: center;
          width: 48px; height: 48px; border-radius: var(--radius-md);
          transition: border-color 0.2s var(--ease-out), background-color 0.2s var(--ease-out), color 0.2s var(--ease-out);
          cursor: pointer; -webkit-tap-highlight-color: transparent;
          &:hover { border-color: var(--accent-border); background-color: var(--surface-accent-tint); color: var(--accent-ink); }
          &:active { transform: scale(0.96); }
        }
      }
      @media screen and (max-width: 480px) { gap: 8px; }
    }
  }
  .hero-content { width: min(100%, var(--content-max-width)); margin: 0 auto; padding: calc(var(--fixed-chrome) + 1rem) 3rem 2rem; position: relative; z-index: 1; }
  .impact-bar {
    margin-top: 36px; padding-top: 16px; border-top: 1px solid var(--border-subtle);
    .impact-label { display: block; font-size: 0.8125rem; font-weight: 500; color: var(--ink-secondary); }
    ul {
      display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-top: 8px;
      color: var(--ink-primary); font-size: 0.875rem; font-weight: 600;
      li { display: inline-flex; align-items: center; }
    }
  }
  @media screen and (max-width: 1000px) { .hero-content { padding: calc(var(--fixed-chrome) + 1rem) 1.75rem 2.5rem; } }
  @media screen and (max-width: 480px) { .hero-content { padding: calc(var(--fixed-chrome) + 0.75rem) 1rem 2rem; } }
  @media (min-width: 701px) { .hero-content { padding-left: clamp(20px, 3vw, 48px); padding-right: clamp(20px, 3vw, 48px); } }
  @media ${DRAWER_MEDIA} { height: auto; min-height: 0; }
  @media (prefers-reduced-motion: reduce) {
    .typography .social .icons .icon { transition: none; &:active { transform: none; } }
  }
`;
