import styled from "styled-components";
import AnimatedSection from "../Components/AnimatedSection";
import ExternalLink from "../Components/ExternalLink";
import certificates from "../data/certification";
import { HOVER_PREVIEW_QUERY } from "../styles/media";
import { InnerLayout, MainLayout } from "../styles/shared";

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const monthDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function formatIssueDate(issuedOn: string) {
  return issuedOn.length === 5
    ? monthDay.format(new Date(`2000-${issuedOn}`))
    : monthYear.format(new Date(issuedOn));
}

export default function CertificationsSection() {
  return <CertificationsStyled>
    <AnimatedSection><h2>Certifications</h2></AnimatedSection>
    <InnerLayout>
      <ul data-gallery="certification" role="list" aria-label="Certificates">
        {certificates.map(({ id, title, issuer, image, thumbnail, issuedOn, badge, verificationUrl }) => {
          const viewLabel = badge ? "View badge" : "View certificate";
          return <li className="gallery-item" key={id}>
            <div className="certificate-card">
              <img className="certificate-thumbnail" src={thumbnail} alt="" loading="lazy" decoding="async" />
              <div className="certificate-details">
                <h3>{title}</h3>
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
    </InnerLayout>
  </CertificationsStyled>;
}

const CertificationsStyled = styled(MainLayout)`
  h2 {
    color: var(--white-color);
    font-size: clamp(1.75rem, 4vw, 2.25rem);
    line-height: 1.2;
    font-weight: 800;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(.875rem, 2vw, 1.25rem);
  }
  .gallery-item { display: grid; min-width: 0; }
  .certificate-card {
    display: grid;
    grid-template-columns: minmax(0, min(34%, 10rem)) minmax(0, 1fr);
    align-items: center;
    gap: clamp(.75rem, 1.6vw, 1.2rem);
    padding: clamp(.75rem, 1.5vw, 1rem);
    min-width: 0;
    background: var(--background-dark-grey);
    border: 1px solid var(--border-color);
    border-radius: 1rem;
    &:focus-within { border-color: var(--primary-color); }
  }
  @media ${HOVER_PREVIEW_QUERY} and (prefers-reduced-motion: no-preference) {
    .certificate-card { transition: transform .4s cubic-bezier(.16, 1, .3, 1); }
    .gallery-item:hover > .certificate-card { transform: translateY(-3px); }
  }
  .certificate-thumbnail {
    display: block;
    width: 100%;
    aspect-ratio: 3 / 2;
    object-fit: contain;
    border-radius: .5rem;
    background: #fff;
  }
  .certificate-details {
    min-width: 0;
    overflow-wrap: anywhere;
    h3 {
      color: var(--white-color);
      font-size: clamp(1rem, 1.6vw, 1.25rem);
      line-height: 1.25;
      font-weight: 800;
    }
    p { font-size: .9rem; line-height: 1.4; }
  }
  .certificate-issuer { color: var(--primary-color); margin-top: .15rem; }
  .light-theme & .certificate-issuer { color: var(--accent-on-surface); }
  .certificate-issued { color: var(--font-light-color); }
  .certificate-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: 1rem;
    margin-top: .15rem;
    a {
      display: inline-flex;
      align-items: center;
      min-height: 2rem;
      font-size: .875rem;
      color: var(--white-color);
      &:hover, &:focus-visible { color: var(--accent-on-surface); }
    }
  }
  @media (max-width: 740px) { ul { grid-template-columns: minmax(0, 1fr); } }
  @media (pointer: coarse) { .certificate-actions a { min-height: 2.75rem; } }
`;
