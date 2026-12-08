import { useId, useState } from "react";
import styled, { css } from "styled-components";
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

export default function OrganizationTimeline({ title, listLabel, groups, compact = false }: {
  title: string; listLabel: string; groups: readonly TimelineGroup[]; compact?: boolean;
}) {
  const timelineId = useId();
  const [expandedDates, setExpandedDates] = useState<string[]>([]);
  const toggleDates = (name: string) => setExpandedDates(previous =>
    previous.includes(name) ? previous.filter(value => value !== name) : [...previous, name],
  );

  return <TimelineStyled $compact={compact}>
    <AnimatedSection><h2>{title}</h2></AnimatedSection>
    <InnerLayout className="timeline-body">
      <ol className="resume-content" role="list" aria-label={listLabel}>
        {groups.map(({ organization, period, details, employment }, index) => {
          const expanded = expandedDates.includes(organization.name);
          const detailsId = `${timelineId}-${index}`;
          const range = period ?? details[0].period;
          const breakNotes = employment?.breakNotes ?? [];
          return <li className="timeline-group" key={organization.name} data-current={employment?.current ? "" : undefined}>
            <div className="timeline-row timeline-heading">
              <h3>
                <ExternalLink className="timeline-organization" href={organization.url}>
                  <span className="timeline-badge">{organization.logo && <CompanyLogo src={organization.logo} />}</span>
                  <span className="timeline-name">{organization.name}</span>
                </ExternalLink>
              </h3>
              <div className="timeline-meta">
                {employment ? <button
                  type="button"
                  className="timeline-date timeline-date-toggle"
                  aria-label={`${range}: exact dates for ${organization.name}`}
                  aria-expanded={expanded}
                  aria-controls={detailsId}
                  title="Show or hide exact dates"
                  onClick={() => toggleDates(organization.name)}
                >{range}</button> : <p className="timeline-date">{range}</p>}
              </div>
            </div>
            <div className="timeline-details" id={detailsId}>
              {details.length === 1 ? <TimelineEntryDetails detail={details[0]} showPeriod={expanded} /> : (
                <ol className="timeline-subentries" role="list" aria-label={`Roles at ${organization.name}`}>
                  {details.map(detail => <li key={`${detail.period}-${detail.title}`}><TimelineEntryDetails detail={detail} showPeriod={!employment || expanded} /></li>)}
                </ol>
              )}
              {expanded && breakNotes.length > 0 && <p className="timeline-note timeline-breaks">
                {breakNotes.length === 1 ? "Break" : "Breaks"} between roles: {breakNotes.join("; ")}
              </p>}
              {employment?.current && <p className="timeline-current">Currently working</p>}
            </div>
          </li>;
        })}
      </ol>
    </InnerLayout>
  </TimelineStyled>;
}

const TimelineStyled = styled(MainLayout)<{ $compact: boolean }>`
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
  .timeline-group[data-current] .timeline-badge {
    border-color: rgba(var(--primary-color-rgb), .35);
  }
  .timeline-date, .timeline-note {
    color: var(--font-light-color);
    font-size: .9rem;
    line-height: 1.45;
  }
  .timeline-meta, .timeline-date { text-align: right; }
  .timeline-date-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: .55rem;
    min-height: 1.75rem;
    padding: .1rem .15rem;
    background: none;
    border: 0;
    border-radius: .25rem;
    cursor: pointer;
    &::after {
      content: "";
      width: .4rem;
      height: .4rem;
      flex: 0 0 .4rem;
      border: solid currentColor;
      border-width: 0 1px 1px 0;
      transform: translateY(-2px) rotate(45deg);
    }
    &[aria-expanded="true"]::after { transform: translateY(1px) rotate(225deg); }
    &:hover, &:focus-visible { color: var(--white-color); }
  }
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
  .timeline-breaks { margin-top: .4rem; }
  .timeline-current {
    display: flex;
    align-items: center;
    gap: .4rem;
    margin-top: .45rem;
    color: #4ade80;
    font-size: .85rem;
    line-height: 1.4;
    &::before { content: ""; width: .45rem; height: .45rem; border-radius: 50%; background: currentColor; }
    .light-theme & { color: #166534; }
  }
  @media (max-width: 640px) {
    --badge-size: 2.75rem;
    --badge-gap: .85rem;
    --group-gap: 2rem;

    .timeline-row { grid-template-columns: minmax(0, 1fr); row-gap: .125rem; }
    .timeline-meta { margin-left: var(--content-inset); }
    .timeline-meta, .timeline-date { text-align: left; }
    .timeline-details { margin-top: .4rem; }
  }
  ${({ $compact }) => $compact && css`
    position: relative;
    z-index: 3;
    background: var(--background-dark-color);
    --group-gap: 1.6rem;
    --detail-gap: .65rem;

    .timeline-body { padding-top: 1rem; }
    @media (max-width: 640px) {
      --group-gap: 1.25rem;
      .timeline-meta, .timeline-date { text-align: right; }
    }
    @media (pointer: coarse) and (max-width: 640px),
           (pointer: coarse) and (max-width: 960px) and (max-height: 500px) {
      .timeline-date-toggle { min-height: 44px; }
      .timeline-details .timeline-row { grid-template-columns: minmax(0, 1fr); row-gap: .125rem; }
      .timeline-details .timeline-date { text-align: left; }
    }
  `}
`;
