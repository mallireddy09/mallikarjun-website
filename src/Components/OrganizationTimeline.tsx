import styled from "styled-components";
import AnimatedSection from "./AnimatedSection";
import { CompanyLogo } from "./CompanyImpactPreview";
import ExternalLink from "./ExternalLink";
import { InnerLayout, MainLayout } from "../styles/shared";
import type { TimelineDetail, TimelineGroup } from "../types/portfolio";

function TimelineEntryDetails({ detail, showPeriod = false }: { detail: TimelineDetail; showPeriod?: boolean }) {
  return <>
    <div className="timeline-row">
      <h4>{detail.title}</h4>
      {showPeriod && <p className="timeline-date">{detail.period}</p>}
    </div>
    {detail.text && <p className="timeline-note">{detail.text}</p>}
  </>;
}

export default function OrganizationTimeline({ title, listLabel, groups, highlightFirst = false }: {
  title: string; listLabel: string; groups: readonly TimelineGroup[]; highlightFirst?: boolean;
}) {
  return <TimelineStyled>
    <AnimatedSection><h2>{title}</h2></AnimatedSection>
    <InnerLayout>
      <ol className="resume-content" role="list" aria-label={listLabel}>
        {groups.map(({ organization, period, details }, index) => (
          <li className="timeline-group" key={organization.name} data-highlighted={highlightFirst && index === 0 ? "" : undefined}>
            <div className="timeline-row timeline-heading">
              <h3>
                <ExternalLink className="timeline-organization" href={organization.url}>
                  <span className="timeline-badge">{organization.logo && <CompanyLogo src={organization.logo} />}</span>
                  <span className="timeline-name">{organization.name}</span>
                </ExternalLink>
              </h3>
              <p className="timeline-date">{period ?? details[0].period}</p>
            </div>
            <div className="timeline-details">
              {details.length === 1 ? <TimelineEntryDetails detail={details[0]} /> : (
                <ol className="timeline-subentries" role="list" aria-label={`Roles at ${organization.name}`}>
                  {details.map(detail => <li key={`${detail.period}-${detail.title}`}><TimelineEntryDetails detail={detail} showPeriod /></li>)}
                </ol>
              )}
            </div>
          </li>
        ))}
      </ol>
    </InnerLayout>
  </TimelineStyled>;
}

const TimelineStyled = styled(MainLayout)`
  --badge-size: 3.25rem;
  --badge-center: calc(var(--badge-size) / 2);
  --badge-gap: 1.25rem;
  --content-inset: calc(var(--badge-size) + var(--badge-gap));
  --group-gap: 2.5rem;
  --detail-gap: 1rem;
  --dot-center: .73rem;

  h2 {
    color: var(--white-color);
    font-size: clamp(1.75rem, 4vw, 2.25rem);
    line-height: 1.2;
    font-weight: 800;
  }
  .timeline-group { position: relative; }
  .timeline-group:not(:last-child) {
    padding-bottom: var(--group-gap);
    &::before {
      content: "";
      position: absolute;
      top: var(--badge-center);
      bottom: calc(-1 * var(--badge-center));
      left: var(--badge-center);
      width: 1px;
      background: var(--border-color);
    }
  }
  .timeline-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 1rem;
    align-items: baseline;
  }
  .timeline-heading { align-items: center; }
  .timeline-organization {
    display: inline-flex;
    align-items: center;
    gap: var(--badge-gap);
    color: var(--white-color);
    font-size: clamp(1.08rem, 2vw, 1.3rem);
    line-height: 1.3;
    font-weight: 800;
    &:hover, &:focus-visible { color: var(--primary-color); }
  }
  .timeline-name { color: inherit; overflow-wrap: anywhere; }
  .timeline-badge {
    position: relative;
    display: grid;
    place-items: center;
    flex: 0 0 var(--badge-size);
    width: var(--badge-size);
    height: var(--badge-size);
    padding: .2rem;
    border: 1px solid var(--border-color);
    border-radius: .75rem;
    background: var(--background-dark-grey);
    > span { width: 100%; height: 100%; margin: 0; }
  }
  .timeline-group[data-highlighted] .timeline-badge {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(var(--primary-color-rgb), .15);
  }
  .timeline-date, .timeline-note {
    color: var(--font-light-color);
    font-size: .9rem;
    line-height: 1.45;
  }
  .timeline-date { text-align: right; }
  .timeline-details {
    margin-top: .15rem;
    margin-left: var(--content-inset);
    h4 {
      color: var(--primary-color);
      font-size: clamp(1rem, 1.75vw, 1.125rem);
      line-height: 1.4;
      font-weight: 700;
      overflow-wrap: anywhere;
    }
  }
  .timeline-subentries {
    display: grid;
    gap: var(--detail-gap);
    > li {
      position: relative;
      padding-left: 1.35rem;
      &::before {
        content: "";
        position: absolute;
        z-index: 1;
        top: var(--dot-center);
        left: 0;
        transform: translateY(-50%);
        width: .6rem;
        height: .6rem;
        border: 2px solid var(--primary-color);
        border-radius: 50%;
        background: var(--background-dark-color);
      }
      &:not(:last-child)::after {
        content: "";
        position: absolute;
        top: var(--dot-center);
        bottom: calc(-1 * (var(--detail-gap) + var(--dot-center)));
        left: calc(.3rem - .5px);
        width: 1px;
        background: var(--border-color);
      }
    }
  }
  @media (max-width: 640px) {
    --badge-size: 2.75rem;
    --badge-gap: .85rem;
    --group-gap: 2rem;

    .timeline-row { grid-template-columns: minmax(0, 1fr); row-gap: .125rem; }
    .timeline-heading .timeline-date { margin-left: var(--content-inset); }
    .timeline-date { text-align: left; }
    .timeline-details { margin-top: .4rem; }
  }
`;
