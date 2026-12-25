import { useId, useState } from "react";
import styled, { css } from "styled-components";
import { ClockIcon } from "./ui/Icons";
import AnimatedSection from "./AnimatedSection";
import { CompanyLogo } from "./CompanyImpactPreview";
import ExternalLink from "./ExternalLink";
import Title from "./Title";
import { InnerLayout, MainLayout } from "../styles/shared";
import type { TimelineDetail, TimelineGroup } from "../types/portfolio";

function TimelineEntryDetails({ detail, showPeriod = false, embedded = false }: {
  detail: TimelineDetail; showPeriod?: boolean; embedded?: boolean;
}) {
  const DetailHeading = embedded ? "h5" : "h4";
  return <>
    <div className="timeline-row">
      <DetailHeading>{detail.title}</DetailHeading>
      {showPeriod && <p className="timeline-date">{detail.period}</p>}
    </div>
    {detail.text && <p className="timeline-note">{detail.text}</p>}
  </>;
}

function RolePreview({ group, id, embedded = false }: { group: TimelineGroup; id: string; embedded?: boolean }) {
  const { details, employment } = group;
  const earlier = details.length - 1;
  const hint = employment?.sharedRoleType
    ? `${details.length} ${employment.sharedRoleType} roles`
    : `+${earlier} earlier ${earlier === 1 ? "role" : "roles"}`;
  const DetailHeading = embedded ? "h5" : "h4";

  return <div className="timeline-details timeline-preview" id={id}>
    <DetailHeading>{details[0].title}</DetailHeading>
    <span className="timeline-note">{hint}</span>
  </div>;
}

function TimelineItem({ group, embedded = false }: { group: TimelineGroup; embedded?: boolean }) {
  const { organization, period, details, employment } = group;
  const detailsId = useId();
  const previewId = `${detailsId}-preview`;
  const multiple = details.length > 1;
  const range = period ?? details[0].period;
  const rolesLabel = `Roles at ${organization.name}`;
  const [expanded, setExpanded] = useState(!multiple);
  const OrgHeading = embedded ? "h4" : "h3";

  return <li className="timeline-group" data-current={employment?.current ? "" : undefined}>
    <div className="timeline-row timeline-heading">
      <OrgHeading>
        <ExternalLink className="timeline-organization" href={organization.url}>
          <span className="timeline-badge">{organization.logo && <CompanyLogo src={organization.logo} />}</span>
          <span className="timeline-name">{organization.name}</span>
        </ExternalLink>
      </OrgHeading>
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
    {!expanded && <RolePreview group={group} id={previewId} embedded={embedded} />}
    <div className="timeline-details" id={detailsId} hidden={!expanded}>
      {multiple ? (
        <ol className="timeline-subentries" role="list" aria-label={rolesLabel}>
          {details.map(detail => <li key={`${detail.period}-${detail.title}`}>
            <TimelineEntryDetails detail={detail} showPeriod embedded={embedded} />
            {detail.breakAfter && <p className="timeline-note timeline-breaks">
              <ClockIcon width="14" height="14" />
              <span>Break between roles: <span>{detail.breakAfter}</span></span>
            </p>}
          </li>)}
        </ol>
      ) : <TimelineEntryDetails detail={details[0]} embedded={embedded} />}
      {employment?.schedule && <p className="timeline-note">{employment.schedule}</p>}
    </div>
  </li>;
}

export default function OrganizationTimeline({ title, listLabel, groups, compact = false, embedded = false }: {
  title: string; listLabel: string; groups: readonly TimelineGroup[]; compact?: boolean; embedded?: boolean;
}) {
  return <TimelineStyled $compact={compact} $embedded={embedded}>
    {embedded ? <AnimatedSection><h3 className="timeline-subheading">{title}</h3></AnimatedSection> : <Title title={title} />}
    <InnerLayout className="timeline-body">
      <ol className="resume-content" role="list" aria-label={listLabel}>
        {groups.map(group => <TimelineItem key={group.organization.name} group={group} embedded={embedded} />)}
      </ol>
    </InnerLayout>
  </TimelineStyled>;
}

const TimelineStyled = styled(MainLayout)<{ $compact: boolean; $embedded: boolean }>`
  ${({ $embedded }) => $embedded && css`
    padding: 0;
    margin-inline: 0;
    max-width: 100%;
    min-height: 0;
  `}
  --badge-size: 3.25rem;
  --badge-center: calc(var(--badge-size) / 2);
  --badge-gap: 1.25rem;
  --content-inset: calc(var(--badge-size) + var(--badge-gap));
  --group-gap: 2.5rem;
  --detail-gap: 1rem;
  --role-size: clamp(1rem, 1.75vw, 1.125rem);
  --dot-center: calc(var(--role-size) * 0.7);

  .timeline-subheading {
    color: var(--ink-primary);
    font-size: clamp(1.25rem, 2vw, 1.5rem);
    line-height: 1.3;
    font-weight: 700;
    letter-spacing: -0.015em;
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
      background: var(--border-subtle);
    }
  }
  .timeline-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 16px;
    align-items: baseline;
  }
  .timeline-heading { align-items: center; }
  .timeline-organization {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    gap: var(--badge-gap);
    color: var(--ink-primary);
    font-size: clamp(1.08rem, 2vw, 1.3rem);
    line-height: 1.3;
    font-weight: 700;
    &:hover, &:focus-visible { color: var(--accent); }
  }
  .timeline-name { color: inherit; overflow-wrap: break-word; }
  .timeline-badge {
    position: relative;
    display: grid;
    place-items: center;
    flex: 0 0 var(--badge-size);
    width: var(--badge-size);
    height: var(--badge-size);
    padding: 0.2rem;
    border: 1px solid var(--border-subtle);
    border-radius: 12px;
    background-color: var(--surface-raised);
    > span { width: 100%; height: 100%; margin: 0; }
  }
  .timeline-group[data-current] .timeline-badge {
    border-color: var(--accent-border);
  }
  .timeline-date, .timeline-note {
    color: var(--ink-secondary);
    font-size: 0.9rem;
    line-height: 1.45;
  }
  .timeline-meta, .timeline-date { text-align: right; }
  .timeline-role-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    min-height: 44px;
    padding: 2px 4px;
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
    &::after {
      content: "";
      width: 0.4rem;
      height: 0.4rem;
      flex: 0 0 0.4rem;
      border: solid currentColor;
      border-width: 0 1px 1px 0;
      transform: translateY(-2px) rotate(45deg);
    }
    &[aria-expanded="true"]::after { transform: translateY(1px) rotate(225deg); }
    &:hover, &:focus-visible { color: var(--ink-primary); }
    &:focus-visible { outline: 2px solid var(--accent); }
  }
  .timeline-details {
    margin-top: 2px;
    margin-left: var(--content-inset);
    h4, h5 {
      color: var(--accent);
      font-size: var(--role-size);
      line-height: 1.4;
      font-weight: 600;
      overflow-wrap: break-word;
    }
  }
  .timeline-preview {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 10px;
    .dark-theme & :is(h4, h5) { color: var(--accent-preview); }
    .dark-theme & .timeline-note { color: var(--ink-muted); }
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
        border: 2px solid var(--accent);
        border-radius: 50%;
        background-color: var(--surface-canvas);
      }
      &:not(:last-child)::after {
        content: "";
        position: absolute;
        top: var(--dot-center);
        bottom: calc(-1 * (var(--detail-gap) + var(--dot-center)));
        left: 5.5px;
        width: 1px;
        background: var(--border-subtle);
      }
    }
  }
  .timeline-current {
    flex: none;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    color: var(--status-live);
    background-color: currentColor;
  }
  .timeline-breaks {
    display: flex;
    width: fit-content;
    max-width: 100%;
    align-items: center;
    gap: 6px;
    padding: 4px 8px;
    border-radius: var(--radius-sm);
    font-size: 0.8125rem;
    line-height: 1.125rem;
    margin-top: 8px;
    background-color: var(--surface-raised);
    span { color: inherit; }
    span span { display: inline-block; }
    svg { width: 14px; height: 14px; flex: none; }
  }
  ${({ $compact }) => !$compact && css`
    @media (max-width: 640px) {
      --badge-size: 2.75rem;
      --badge-gap: 0.85rem;
      --group-gap: 2rem;

      .timeline-row { grid-template-columns: minmax(0, 1fr); row-gap: 2px; }
      .timeline-meta { margin-left: var(--content-inset); }
      .timeline-meta, .timeline-date { text-align: left; }
      .timeline-details { margin-top: 6px; }
    }
  `}
  ${({ $compact }) => $compact && css`
    position: relative;
    z-index: 3;
    background-color: var(--surface-canvas);
    --badge-size: 40px;
    --badge-gap: 16px;
    --group-gap: 1.6rem;
    --detail-gap: 0.65rem;

    .timeline-body { padding-top: 16px; }
    .timeline-organization { display: flex; width: fit-content; max-width: 100%; }
    .timeline-badge { padding: 5px; overflow: hidden; border-radius: 8px; }
    .timeline-meta { display: flex; gap: 4px 8px; align-items: center; }
    .timeline-date { white-space: nowrap; }

    @media (max-width: 768px), (pointer: coarse) and (max-width: 960px) and (max-height: 500px) {
      padding-inline: 20px;
      --badge-gap: 14px;
      --group-gap: 24px;
      --detail-gap: 12px;
      --dot-center: 0.625rem;
      h2 { font-size: 1.75rem; }
      .timeline-body { padding-top: 24px; }
      .timeline-heading { display: flex; flex-wrap: wrap; column-gap: 8px; min-height: 44px; padding-left: var(--content-inset); }
      /* At large text sizes the date can wrap below the name instead of squeezing it to zero. */
      .timeline-heading h3 { flex: 1 0 min(5rem, 100%); }
      .timeline-meta { min-width: 0; max-width: 100%; }
      .timeline-meta .timeline-date { white-space: normal; }
      .timeline-badge { position: absolute; top: 2px; left: 0; }
      .timeline-organization { min-width: 44px; min-height: 44px; font-size: 1rem; line-height: 1.25rem; }
      .timeline-role-toggle { min-height: 44px; gap: 6px; }
      .timeline-date, .timeline-note { font-size: 0.8125rem; line-height: 1.125rem; }
      .timeline-details { margin-top: 8px; }
      .timeline-details .timeline-row { grid-template-columns: minmax(0, 1fr); row-gap: 0; }
      .timeline-details .timeline-date { text-align: left; white-space: normal; }
      .timeline-details h4 { font-size: 0.9375rem; line-height: 1.25rem; text-wrap: balance; }
      .timeline-subentries > li { padding-left: 21px; }
      .timeline-note.timeline-breaks { font-size: 0.75rem; line-height: 1rem; }
    }
    @media (max-width: 390px) {
      .timeline-meta .timeline-date { font-size: 0.75rem; }
    }
    @media (max-width: 360px) {
      --badge-gap: 8px;
      .timeline-organization { font-size: 0.9375rem; }
      .timeline-heading { column-gap: 4px; }
      .timeline-meta { gap: 4px; }
    }
  `}
`;
