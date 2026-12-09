import { publicAsset } from "../helper/publicAsset";
import { Fragment, useEffect, useState } from "react";
import styled from "styled-components";
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import PrimaryButton from "../Components/PrimaryButton";
import { PROFILE, HEADLINE, HERO_SUMMARY, ORGANIZATIONS_SUPPORTED } from "../data/profile";
import { RESUME_FILE_NAME, resumePdf } from "../data/resume";
import ExternalLink from "../Components/ExternalLink";
import ProfileLinkPreview from "../Components/ProfileLinkPreview";
import { gradientText } from "../styles/shared";
import CompanyImpactPreview from "../Components/CompanyImpactPreview";
import LiveDataPipeline from "../Components/LiveDataPipeline";
import { DRAWER_MEDIA } from "../styles/media";

const SOCIAL_LINKS = [
  { key: "github", href: PROFILE.github, label: "GitHub", image: publicAsset("/images/3d/github-clear-3d.webp"), className: "icon i-github", preview: { kind: "github" as const, handle: "mallireddy09" } },
  { key: "linkedin", href: PROFILE.linkedin, label: "LinkedIn", image: publicAsset("/images/3d/linkedin-brand-3d.webp"), className: "icon i-linkedin", preview: { kind: "linkedin" as const, handle: "mallireddy09" } },
  { key: "twitter", href: PROFILE.twitter, label: "X (Twitter)", image: publicAsset("/images/3d/x-brand-3d.webp"), className: "icon", preview: { kind: "x" as const, handle: "@MalliReddy09" } },
];

export default function HomePage() {
  const [hasScrolled, setHasScrolled] = useState(() => window.scrollY > 24);
  useEffect(() => {
    const updateScroll = () => setHasScrolled(window.scrollY > 24);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  return <HomePageStyled>
    <div className="hero-content"><div className="typography">
      <div className="hero-main">
        <div className="hero-intro">
          <h1 className="gradient-text">{PROFILE.name}</h1>
          <p className="hero-headline">{HEADLINE.map((segment, index) => <Fragment key={segment}>
            {index > 0 && <> <span className="headline-divider" aria-hidden="true">|</span> </>}
            <span className="headline-segment" style={{ animationDelay: `${index * 120}ms` }}>{segment}</span>
          </Fragment>)}</p>
          <p className="hero-summary">{HERO_SUMMARY}</p>
          <div className="hero-actions">
            <PrimaryButton title="Explore My Work" href="#experience" solid />
            <PrimaryButton title="Download Résumé" href={resumePdf} download={RESUME_FILE_NAME} showDownloadIcon />
          </div>
          <div className="social" aria-label="Profiles and contact">
            <PrimaryButton title="View résumé" showDownloadIcon iconOnly iconSrc={publicAsset("/images/3d/resume-clear-3d.webp")} preview={{ kind: "resume" }} />
            <div className="icons">
              {SOCIAL_LINKS.map(({ key, href, label, image, className, preview }) => (
                <ProfileLinkPreview key={key} label={label} href={href} {...preview}>
                  <ExternalLink href={href} aria-label={label} className={className}><img className="social-art" src={image} alt="" width="48" height="48" /></ExternalLink>
                </ProfileLinkPreview>
              ))}
              <a className="icon i-email" href={`mailto:${PROFILE.email}`} aria-label={`Email ${PROFILE.email}`}><MailOutlineRoundedIcon aria-hidden="true" /></a>
            </div>
          </div>
        </div>
        <LiveDataPipeline />
      </div>
      <div className="impact-bar">
        <h2 className="impact-label" id="organizations-supported">Organizations and platforms supported</h2>
        <ul aria-labelledby="organizations-supported">{ORGANIZATIONS_SUPPORTED.map(company => <li key={company.name}><CompanyImpactPreview company={company} /></li>)}</ul>
      </div>
    </div></div>
    <div className={`scroll-indicator${hasScrolled ? " is-hidden" : ""}`} aria-hidden="true"><div className="mouse"><div className="wheel" /></div></div>
  </HomePageStyled>;
}

const HomePageStyled = styled.header`
  width: 100%; min-height: 100vh; min-height: 100dvh; display: flex; align-items: center; position: relative; overflow: hidden;
  .hero-main { position: relative; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); align-items: center; gap: 28px; }
  .hero-intro { min-width: 0; }
  @media(max-width: 700px) { .hero-main { grid-template-columns: minmax(0, 1fr); gap: 24px; } }
  .gradient-text { ${gradientText} }
  .typography { position: relative; min-width: 0; max-width: 100%; margin: 0; line-height: 1.5; z-index: 1;
    h1 { font-size: clamp(2.1rem, 4vw, 3.6rem); margin-bottom: .75rem; }
    .hero-headline { display: flex; flex-wrap: wrap; gap: .25rem .6rem; margin-bottom: 1rem; color: var(--white-color); font-size: clamp(1rem, 1.6vw, 1.2rem); font-weight: 700; line-height: 1.5; }
    .headline-segment { color: inherit; animation: headline-in .5s ease-out both; }
    .headline-segment:first-child { color: var(--primary-color); }
    .headline-divider { color: var(--font-light-color); font-weight: 400; }
    .hero-summary { max-width: min(100%, 520px); color: var(--font-light-color); @media screen and (max-width: 502px) { font-size: 0.95rem; } }
    .hero-actions { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: 1.5rem; }
    .social { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin-top: 1.25rem;
      a { display: inline-flex; align-items: center; }
      .icons { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem;
        .icon { border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: center; width: 58px; height: 58px; border-radius: 50%; transition: border-color .3s, box-shadow .3s, transform .3s; cursor: pointer; -webkit-tap-highlight-color: transparent;
          &:hover { border-color: var(--primary-color); color: var(--primary-color); transform: translateY(-3px); box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.3); }
        }
        .social-art { display: block; width: 48px; height: 48px; object-fit: contain; }
        .i-email { color: var(--white-color); svg { font-size: 1.6rem; } }
      }
      .i-github:hover { border-color: var(--white-color); } .i-linkedin:hover { border-color: #0077b5; box-shadow: 0 4px 12px rgba(0, 119, 181, 0.3); }
    }
  }
  @keyframes headline-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  .hero-content { width: min(100%, 1400px); margin: 0 auto; padding: calc(var(--fixed-chrome) + 1rem) 3rem 2rem; position: relative; z-index: 1; }
  .impact-bar { margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-color);
    .impact-company { display: inline-flex; align-items: center; gap: .45rem; transition: transform .4s cubic-bezier(.16, 1, .3, 1); } li:hover .impact-company { transform: translateY(-3px); }
    .impact-label { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--font-light-color); }
    ul { display: flex; flex-wrap: wrap; gap: 0.45rem 0.75rem; margin-top: 0.4rem; color: var(--white-color); font-size: 0.72rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; li { display: inline-flex; align-items: center; gap: 0.45rem; &:not(:last-child)::after { content: "·"; margin-left: 0.75rem; color: var(--primary-color); } } }
  }
  @media screen and (max-width: 1000px) { .hero-content { padding: calc(var(--fixed-chrome) + 1rem) 1.75rem 2.5rem; } }
  @media screen and (max-width: 480px) { .hero-content { padding: calc(var(--fixed-chrome) + 0.75rem) 1rem 2rem; } }
  @media(min-width: 701px) { .hero-content { padding-left: clamp(20px, 3vw, 48px); padding-right: clamp(20px, 3vw, 48px); } }
  .scroll-indicator { opacity: 1; transition: opacity .2s ease; pointer-events: none; &.is-hidden { opacity: 0; } position: absolute; bottom: 2rem; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; animation: bounce 2s ease-in-out infinite;
    .mouse { width: 26px; height: 40px; border: 2px solid var(--border-color); border-radius: 13px; position: relative; .wheel { width: 4px; height: 8px; background: var(--primary-color); border-radius: 2px; position: absolute; top: 6px; left: 50%; transform: translateX(-50%); animation: scroll-wheel 2s ease-in-out infinite; } }
    @media screen and (max-width: 768px) { display: none; }
  }
  @media ${DRAWER_MEDIA} { height: auto; min-height: 0; .scroll-indicator { display: none; } }
  @media (prefers-reduced-motion: reduce) {
    .scroll-indicator, .scroll-indicator .mouse .wheel, .typography .headline-segment { animation: none; }
    .impact-company, .typography .social .icons .icon { transition: none; }
    li:hover .impact-company, .typography .social .icons .icon:hover { transform: none; }
  }
  @keyframes bounce { 0%, 100% { transform: translateX(-50%) translateY(0); } 50% { transform: translateX(-50%) translateY(8px); } }
  @keyframes scroll-wheel { 0% { opacity: 1; top: 6px; } 100% { opacity: 0; top: 20px; } }
`;
