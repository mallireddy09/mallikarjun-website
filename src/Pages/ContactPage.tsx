import { useEffect, useRef, useState } from "react";
import { Link as RouterLink, useInRouterContext } from "react-router-dom";
import styled from "styled-components";
import ExternalLink from "../Components/ExternalLink";
import { CheckIcon, CopyIcon } from "../Components/ui/Icons";
import { MainLayout } from "../styles/shared";
import { PROFILE, RESUME_ICON, SOCIAL_LINKS } from "../data/profile";

export default function ContactPage() {
  const inRouter = useInRouterContext();
  const [copiedAt, setCopiedAt] = useState<number | null>(null);
  const copied = copiedAt !== null;
  const copyLabel = copied ? "Email copied" : "Copy email";
  const [copyError, setCopyError] = useState(false);
  const latestAttempt = useRef(0);
  useEffect(() => () => { latestAttempt.current++; }, []);

  useEffect(() => {
    if (copiedAt === null) return;
    const timer = window.setTimeout(() => setCopiedAt(null), 10_000);
    return () => window.clearTimeout(timer);
  }, [copiedAt]);

  const copyEmail = async () => {
    const attempt = ++latestAttempt.current;
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      if (attempt !== latestAttempt.current) return;
      setCopiedAt(Date.now());
      setCopyError(false);
    } catch {
      if (attempt !== latestAttempt.current) return;
      setCopiedAt(null);
      setCopyError(true);
    }
  };

  return (
    <MainLayout>
      <ContactPageStyled>
        <div className="contact-banner">
          <h2>Let’s build something useful</h2>
          <p className="contact-subtitle">Have a data challenge, an idea, or a good question? Let’s talk.</p>
          <div className="contact-email-row">
            <a className="contact-email-link" href={`mailto:${PROFILE.email}`}>
              {PROFILE.email}
            </a>
            <button type="button" className={`copy-email${copied ? " is-copied" : ""}`} onClick={copyEmail} aria-label={copyLabel} title={copyLabel}>
              {copied ? <CheckIcon width="20" height="20" /> : <CopyIcon width="20" height="20" />}
            </button>
          </div>
          <p className={`copy-status${copyError ? "" : " visually-hidden"}`} role="status">{copyError ? `You can email me at ${PROFILE.email}` : copied ? "Email address copied to clipboard." : ""}</p>
          <div className="contact-links">
            <div className="contact-socials">
              {SOCIAL_LINKS.map(({ key, href, label, image }) => (
                <ExternalLink key={key} href={href} aria-label={label} className="contact-social-link">
                  <img className="contact-link-art" src={image} alt="" width="32" height="32" decoding="async" />
                </ExternalLink>
              ))}
            </div>
            {inRouter ? (
              <RouterLink className="contact-resume" to={PROFILE.resume}>
                <img className="contact-link-art" src={RESUME_ICON} alt="" width="28" height="28" decoding="async" />
                <span>Resume</span>
              </RouterLink>
            ) : (
              <a className="contact-resume" href={PROFILE.resume}>
                <img className="contact-link-art" src={RESUME_ICON} alt="" width="28" height="28" decoding="async" />
                <span>Resume</span>
              </a>
            )}
          </div>
        </div>
      </ContactPageStyled>
    </MainLayout>
  );
}

const ContactPageStyled = styled.section`
  .contact-banner {
    background-color: var(--surface-banner);
    border: 1px solid var(--border-subtle);
    color: var(--ink-secondary);
    padding: clamp(24px, 3.5vw, 44px);
    border-radius: var(--radius-xl);
  }
  .contact-banner h2 {
    color: var(--ink-on-banner);
    font-size: clamp(1.75rem, 3.6vw, 3.25rem);
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.028em;
    text-wrap: normal;
  }
  .contact-subtitle {
    margin-top: 12px;
    font-size: clamp(0.98rem, 1.35vw, 1.1875rem);
    line-height: 1.5;
    color: var(--ink-secondary);
    text-wrap: normal;
  }
  .contact-email-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 24px;
  }
  .contact-email-link,
  .copy-email,
  .contact-resume,
  .contact-social-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 48px;
    background-color: var(--surface-canvas);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    color: var(--ink-primary);
    -webkit-tap-highlight-color: transparent;
    transition: background-color 0.2s var(--ease-out), border-color 0.2s var(--ease-out), color 0.2s var(--ease-out), transform 0.15s var(--ease-out);
  }
  .contact-email-link {
    max-width: 100%;
    padding: 10px 18px;
    font-size: clamp(0.9375rem, 1.2vw, 1.0625rem);
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .copy-email {
    width: 48px;
    height: 48px;
    flex: 0 0 48px;
    cursor: pointer;
  }
  .contact-email-link:hover,
  .contact-email-link:focus-visible,
  .copy-email:hover,
  .copy-email:focus-visible,
  .copy-email.is-copied,
  .contact-resume:hover,
  .contact-resume:focus-visible,
  .contact-social-link:hover,
  .contact-social-link:focus-visible {
    background-color: var(--surface-accent-tint);
    border-color: var(--accent-border);
    color: var(--accent-ink);
  }
  .contact-email-link:active,
  .copy-email:active,
  .contact-resume:active,
  .contact-social-link:active {
    transform: scale(0.97);
  }
  .contact-banner :focus-visible { outline-color: var(--accent); outline-offset: 4px; }
  .copy-status:not(.visually-hidden) { font-size: 0.875rem; margin-top: 12px; overflow-wrap: break-word; }
  .contact-links {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid var(--border-subtle);
  }
  .contact-socials {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
  }
  .contact-resume {
    gap: 10px;
    padding: 8px 18px 8px 12px;
    font-size: 0.9375rem;
    font-weight: 600;
    span { color: inherit; }
  }
  .contact-social-link {
    width: 48px;
    height: 48px;
  }
  .contact-link-art {
    display: block;
    object-fit: contain;
  }
  .contact-resume .contact-link-art { width: 28px; height: 28px; }
  .contact-social-link .contact-link-art { width: 32px; height: 32px; }
  @media (prefers-reduced-motion: reduce) {
    .contact-email-link, .copy-email, .contact-resume, .contact-social-link { transition: none; }
    .contact-email-link:active, .copy-email:active, .contact-resume:active, .contact-social-link:active { transform: none; }
  }
`;
