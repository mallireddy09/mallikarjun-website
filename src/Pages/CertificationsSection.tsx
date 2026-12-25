import { useId, useState } from "react";
import styled from "styled-components";
import AnimatedSection from "../Components/AnimatedSection";
import ExternalLink from "../Components/ExternalLink";
import certificates, { INITIAL_CERTIFICATIONS_COUNT } from "../data/certification";
import { InnerLayout, panelSurface, selectedSurface } from "../styles/shared";

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

function formatIssueDate(issuedOn: string) {
  return monthYear.format(new Date(issuedOn));
}

export default function CertificationsSection() {
  const [showAll, setShowAll] = useState(false);
  const listId = useId();
  const visibleCertificates = showAll ? certificates : certificates.slice(0, INITIAL_CERTIFICATIONS_COUNT);
  const remainingCount = Math.max(0, certificates.length - INITIAL_CERTIFICATIONS_COUNT);

  return <CertificationsStyled>
    <AnimatedSection>
      <h3 className="certifications-subheading">Certifications</h3>
    </AnimatedSection>
    <InnerLayout>
      <ul id={listId} data-gallery="certification" role="list" aria-label="Certificates">
        {visibleCertificates.map(({ id, title, issuer, image, thumbnail, issuedOn, badge, verificationUrl }) => {
          const viewLabel = badge ? "View badge" : "View certificate";
          return <li className="gallery-item" key={id}>
            <div className="certificate-card">
              <img className="certificate-thumbnail" src={thumbnail} alt="" loading="lazy" decoding="async" />
              <div className="certificate-details">
                <h4>{title}</h4>
                <p className="certificate-issuer">{issuer}</p>
                <p className="certificate-issued">Issued <time dateTime={issuedOn}>{formatIssueDate(issuedOn)}</time></p>
                <div className="certificate-actions">
                  <ExternalLink href={image} aria-label={`${viewLabel}: ${title} (opens in a new tab)`}>{viewLabel}</ExternalLink>
                  <ExternalLink href={verificationUrl} aria-label={`Verify credential: ${title} (opens in a new tab)`}>
                    Verify credential
                  </ExternalLink>
                </div>
              </div>
            </div>
          </li>;
        })}
      </ul>
      {remainingCount > 0 && (
        <div className="certifications-more">
          <button
            type="button"
            className="certifications-toggle"
            aria-expanded={showAll}
            aria-controls={listId}
            onClick={() => setShowAll(open => !open)}
          >
            <span>{showAll ? "Show less" : `Show more (${remainingCount})`}</span>
          </button>
        </div>
      )}
    </InnerLayout>
  </CertificationsStyled>;
}

const CertificationsStyled = styled.div`
  .certifications-subheading {
    color: var(--ink-primary);
    font-size: clamp(1.25rem, 2vw, 1.5rem);
    line-height: 1.3;
    font-weight: 700;
    letter-spacing: -0.015em;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(14px, 2vw, 20px);
  }
  .gallery-item { display: grid; min-width: 0; }
  .certificate-card {
    ${panelSurface}
    display: grid;
    grid-template-columns: minmax(0, min(34%, 10rem)) minmax(0, 1fr);
    align-items: center;
    gap: clamp(12px, 1.6vw, 20px);
    padding: clamp(12px, 1.5vw, 16px);
    min-width: 0;
    border-radius: var(--radius-lg);
    transition: border-color 0.2s var(--ease-out);
    &:focus-within { border-color: var(--accent-border); }
  }
  .certificate-thumbnail {
    display: block;
    width: 100%;
    aspect-ratio: 3 / 2;
    object-fit: contain;
    border-radius: var(--radius-sm);
    background-color: var(--surface-thumb);
  }
  .certificate-details {
    min-width: 0;
    overflow-wrap: break-word;
    h4 {
      color: var(--ink-primary);
      font-size: clamp(1rem, 1.6vw, 1.2rem);
      line-height: 1.25;
      font-weight: 700;
    }
    p { font-size: 0.9rem; line-height: 1.45; }
  }
  .certificate-issuer { color: var(--accent-ink); margin-top: 4px; }
  .certificate-issued { color: var(--ink-secondary); }
  .certificate-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: 16px;
    margin-top: 4px;
    a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--ink-primary);
      text-decoration: none;
      &:hover, &:focus-visible {
        color: var(--accent-ink);
        text-decoration: underline;
        text-underline-offset: 3px;
      }
    }
  }
  .certifications-more {
    display: flex;
    justify-content: center;
    margin-top: 24px;
  }
  .certifications-toggle {
    ${panelSurface}
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 44px;
    padding: 10px 20px;
    border-radius: var(--radius-pill);
    color: var(--ink-primary);
    font: 600 0.875rem/1.4 var(--font-sans);
    cursor: pointer;
    transition: border-color 0.2s var(--ease-out), background-color 0.2s var(--ease-out), color 0.2s var(--ease-out);
    &::after {
      content: "";
      width: 0.42rem;
      height: 0.42rem;
      border: solid currentColor;
      border-width: 0 1.5px 1.5px 0;
      transform: translateY(-2px) rotate(45deg);
      transition: transform 0.2s var(--ease-out);
    }
    &[aria-expanded="true"]::after {
      transform: translateY(2px) rotate(225deg);
    }
    &:hover, &:focus-visible {
      ${selectedSurface}
      color: var(--accent-ink);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .certificate-card, .certifications-toggle, .certifications-toggle::after { transition: none; }
  }
  @media (max-width: 740px) { ul { grid-template-columns: minmax(0, 1fr); } }
`;
