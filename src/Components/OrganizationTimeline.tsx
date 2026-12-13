import { useId, useState } from "react";
import AccessTime from "@mui/icons-material/AccessTime";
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

function RolePreview({ group, id }: { group: TimelineGroup; id: string }) {
  const { details, employment } = group;
  const earlier = details.length - 1;
  const hint = employment?.sharedRoleType
    ? `${details.length} ${employment.sharedRoleType} roles`
    : `+${earlier} earlier ${earlier === 1 ? "role" : "roles"}`;

  return <div className="timeline-details timeline-preview" id={id}>
    <h4>{details[0].title}</h4>
    <span className="timeline-note">• {hint}</span>
  </div>;
}

function TimelineItem({ group }: { group: TimelineGroup }) {
  const { organization, period, details, employment } = group;
  const detailsId = useId();
  const previewId = `${detailsId}-preview`;
  const multiple = details.length > 1;
  const range = period ?? details[0].period;
  const rolesLabel = `Roles at ${organization.name}`;
  const [expanded, setExpanded] = useState(true);

  return <li className="timeline-group" data-current={employment?.current ? "" : undefined}>
    <div className="timeline-row timeline-heading">
      <h3>
        <ExternalLink className="timeline-organization" href={organization.url}>
          <span className="timeline-badge">{organization.logo && <CompanyLogo src={organization.logo} />}</span>
          <span className="timeline-name">{organization.name}</span>
        </ExternalLink>
      </h3>
      <div className="timeline-meta">
        {employment?.current && <span className="timeline-current" aria-hidden="true" />}
        {multiple ? <button
          type="button"
          className="timeline-role-toggle timeline-date"
          aria-label={`${rolesLabel}: ${range}`}
          aria-expanded={expanded}
          aria-controls={detailsId}
          aria-describedby={expanded ? undefined : previewId}
          onClick={() => setExpanded(open => !open)}
        >{range}</button> : <p className="timeline-date">{range}</p>}
      </div>
    </div>
    {!expanded && <RolePreview group={group} id={previewId} />}
    <div className="timeline-details" id={detailsId} hidden={!expanded}>
      {multiple ? (
        <ol className="timeline-subentries" role="list" aria-label={rolesLabel}>
          {details.map(detail => <li key={`${detail.period}-${detail.title}`}>
            <TimelineEntryDetails detail={detail} showPeriod />
            {detail.breakAfter && <p className="timeline-note timeline-breaks">
              <AccessTime aria-hidden="true" />
              <span>Break between roles: <span>{detail.breakAfter}</span></span>
            </p>}
          </li>)}
        </ol>
      ) : <TimelineEntryDetails detail={details[0]} />}
      {employment?.schedule && <p className="timeline-note">{employment.schedule}</p>}
    </div>
  </li>;
}

export default function OrganizationTimeline({ title, listLabel, groups, compact = false }: {
  title: string; listLabel: string; groups: readonly TimelineGroup[]; compact?: boolean;
}) {
  return <TimelineStyled $compact={compact}>
    <AnimatedSection><h2>{title}</h2></AnimatedSection>
    <InnerLayout className="timeline-body">
      <ol className="resume-content" role="list" aria-label={listLabel}>
        {groups.map(group => <TimelineItem key={group.organization.name} group={group} />)}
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
  --role-size: clamp(1rem, 1.75vw, 1.125rem);
  --dot-center: calc(var(--role-size) * .7);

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
  .timeline-role-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: .55rem;
    min-height: var(--badge-size);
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
    &:focus-visible { outline: 2px solid var(--primary-color); }
  }
  .timeline-details {
    margin-top: .15rem;
    margin-left: var(--content-inset);
    h4 {
      color: var(--primary-color);
      font-size: var(--role-size);
      line-height: 1.4;
      font-weight: 700;
      overflow-wrap: anywhere;
    }
  }
  .timeline-preview {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 6px;
    .dark-theme & h4 { color: #60a5fa; }
    .dark-theme & .timeline-note { color: #9ca3af; }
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
        box-sizing: border-box;
        width: 12px;
        height: 12px;
        border: 2px solid var(--primary-color);
        border-radius: 50%;
        background: var(--background-dark-color);
      }
      &:not(:last-child)::after {
        content: "";
        position: absolute;
        top: var(--dot-center);
        bottom: calc(-1 * (var(--detail-gap) + var(--dot-center)));
        left: 5.5px;
        width: 1px;
        background: var(--border-color);
      }
    }
  }
  .timeline-current {
    flex: none;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    color: #4ade80;
    background: currentColor;
    box-shadow: 0 0 7px color-mix(in srgb, currentColor 70%, transparent);
    .light-theme & { color: #166534; }
  }
  .timeline-breaks {
    display: flex;
    width: fit-content;
    max-width: 100%;
    align-items: center;
    gap: 5px;
    padding: 4px 8px;
    border-radius: 8px;
    font-size: .8125rem;
    line-height: 1.125rem;
    margin-top: 8px;
    background: var(--background-dark-grey);
    span { color: inherit; }
    span span { display: inline-block; }
    svg { font-size: .875rem; flex: none; }
  }
  ${({ $compact }) => !$compact && css`
    @media (max-width: 640px) {
      --badge-size: 2.75rem;
      --badge-gap: .85rem;
      --group-gap: 2rem;

      .timeline-row { grid-template-columns: minmax(0, 1fr); row-gap: .125rem; }
      .timeline-meta { margin-left: var(--content-inset); }
      .timeline-meta, .timeline-date { text-align: left; }
      .timeline-details { margin-top: .4rem; }
    }
  `}
  ${({ $compact }) => $compact && css`
    position: relative;
    z-index: 3;
    background: var(--background-dark-color);
    --badge-size: 40px;
    --badge-gap: 16px;
    --group-gap: 1.6rem;
    --detail-gap: .65rem;

    .timeline-body { padding-top: 1rem; }
    .timeline-organization { display: flex; width: fit-content; max-width: 100%; }
    .timeline-badge { padding: 5px; overflow: hidden; border-radius: 8px; }
    .timeline-meta { display: flex; gap: 4px 8px; align-items: center; }
    .timeline-date { white-space: nowrap; }

    @media (max-width: 768px), (pointer: coarse) and (max-width: 960px) and (max-height: 500px) {
      padding-inline: 20px;
      --badge-gap: 14px;
      --group-gap: 24px;
      --detail-gap: 12px;
      --dot-center: .625rem;
      h2 { font-size: 1.5rem; }
      .timeline-body { padding-top: 24px; }
      .timeline-heading { display: flex; flex-wrap: wrap; column-gap: 8px; min-height: 44px; padding-left: var(--content-inset); }
      /* At large text sizes the date can wrap below the name instead of squeezing it to zero. */
      .timeline-heading h3 { flex: 1 0 min(5rem, 100%); }
      .timeline-meta { min-width: 0; max-width: 100%; }
      .timeline-meta .timeline-date { white-space: normal; }
      .timeline-badge { position: absolute; top: 0; left: 0; }
      .timeline-organization { min-height: 24px; font-size: 1rem; line-height: 1.25rem; }
      .timeline-role-toggle { min-height: 44px; gap: 6px; }
      .timeline-date, .timeline-note { font-size: .8125rem; line-height: 1.125rem; }
      .timeline-details { margin-top: 8px; }
      .timeline-details .timeline-row { grid-template-columns: minmax(0, 1fr); row-gap: 0; }
      .timeline-details .timeline-date { text-align: left; white-space: normal; }
      .timeline-details h4 { font-size: .9375rem; line-height: 1.25rem; text-wrap: balance; }
      .timeline-subentries > li { padding-left: 21px; }
      .timeline-note.timeline-breaks { font-size: .75rem; line-height: 1rem; }
    }
    @media (max-width: 390px) {
      .timeline-meta .timeline-date { font-size: .75rem; }
    }
    @media (max-width: 360px) {
      --badge-gap: 8px;
      .timeline-organization { font-size: .9375rem; }
      .timeline-heading { column-gap: 4px; }
      .timeline-meta { gap: 4px; }
    }
  `}
`;
