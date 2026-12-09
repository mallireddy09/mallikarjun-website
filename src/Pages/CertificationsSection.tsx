import styled from "styled-components";
import ExternalLink from "../Components/ExternalLink";
import Title from "../Components/Title";
import { additionalCertificates, featuredCertificates, type Certification } from "../data/certification";
import { HOVER_PREVIEW_QUERY } from "../styles/media";
import { InnerLayout, MainLayout } from "../styles/shared";

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const formatDate = (date: string) => monthYear.format(new Date(date));

function CertificateCard({ title, issuer, image, thumbnail, issuedOn, expiresOn, badge, verificationUrl }: Certification) {
  const viewLabel = badge ? "View badge" : "View certificate";
  return <li className="gallery-item">
    <div className="certificate-card">
      <img className="certificate-thumbnail" src={thumbnail} alt="" loading="lazy" decoding="async" />
      <div className="certificate-details">
        <h3>{title}</h3>
        <p className="certificate-issuer">{issuer}</p>
        {issuedOn && <p className="certificate-issued">
          Issued <time dateTime={issuedOn}>{formatDate(issuedOn)}</time>
          {expiresOn && <> · Expires <time dateTime={expiresOn}>{formatDate(expiresOn)}</time></>}
        </p>}
        <div className="certificate-actions">
          <ExternalLink href={image} aria-label={`${viewLabel}: ${title} (opens in a new tab)`}>{viewLabel}</ExternalLink>
          <ExternalLink href={verificationUrl} aria-label={`Verify credential: ${title} (opens in a new tab)`}>Verify credential</ExternalLink>
        </div>
      </div>
    </div>
  </li>;
}

export default function CertificationsSection() {
  return <CertificationsStyled>
    <Title title="Certifications" />
    <InnerLayout>
      <ul data-gallery="certification" role="list" aria-label="Data engineering certifications">
        {featuredCertificates.map(certificate => <CertificateCard key={certificate.id} {...certificate} />)}
      </ul>
      <details className="more-certificates">
        <summary>More certifications ({additionalCertificates.length})<span aria-hidden="true" className="expand">+</span></summary>
        <ul role="list" aria-label="Additional certifications" className="is-compact">
          {additionalCertificates.map(certificate => <CertificateCard key={certificate.id} {...certificate} />)}
        </ul>
      </details>
    </InnerLayout>
  </CertificationsStyled>;
}

const CertificationsStyled = styled(MainLayout)`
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
    background: var(--surface-color);
    border: 1px solid var(--border-color);
    border-radius: 1rem;
    &:focus-within { border-color: var(--primary-color); }
  }
  @media ${HOVER_PREVIEW_QUERY} and (prefers-reduced-motion: no-preference) {
    .certificate-card { transition: transform .4s cubic-bezier(.16, 1, .3, 1); }
    .gallery-item:hover > .certificate-card { transform: translateY(-3px); }
  }
  .certificate-thumbnail { display: block; width: 100%; aspect-ratio: 3 / 2; object-fit: contain; border-radius: .5rem; background: #fff; }
  .certificate-details {
    min-width: 0;
    overflow-wrap: anywhere;
    h3 { color: var(--white-color); font-size: clamp(1rem, 1.6vw, 1.15rem); line-height: 1.3; font-weight: 800; }
    p { font-size: .9rem; line-height: 1.4; }
  }
  .certificate-issuer { color: var(--primary-color); margin-top: .15rem; }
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
      &:hover, &:focus-visible { color: var(--primary-color); }
    }
  }
  .more-certificates { margin-top: 1.25rem; }
  .more-certificates > summary {
    display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 44px; padding: .75rem 1.25rem;
    border: 1px solid var(--border-color); border-radius: 1rem; background: var(--surface-color);
    color: var(--white-color); font-weight: 700; cursor: pointer; list-style: none;
    &::-webkit-details-marker { display: none; }
    &:hover, &:focus-visible { border-color: var(--primary-color); }
  }
  .more-certificates[open] > summary { margin-bottom: 1rem; }
  .more-certificates[open] .expand { transform: rotate(45deg); }
  .expand { color: inherit; font-size: 1.5rem; line-height: 1; }
  .is-compact .certificate-card { grid-template-columns: minmax(0, min(26%, 7rem)) minmax(0, 1fr); }
  .is-compact h3 { font-size: 1rem; }
  @media (max-width: 740px) { ul { grid-template-columns: minmax(0, 1fr); } }
  @media (pointer: coarse) { .certificate-actions a { min-height: 2.75rem; } }
`;
