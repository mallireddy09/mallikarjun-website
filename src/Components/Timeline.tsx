import styled from "styled-components";
import { CompanyLogo } from "./CompanyImpactPreview";
import ExternalLink from "./ExternalLink";
import Title from "./Title";
import { InnerLayout, MainLayout } from "../styles/shared";
import type { TimelineEntry } from "../types/portfolio";

export default function Timeline({ title, listLabel, entries }: { title: string; listLabel: string; entries: readonly TimelineEntry[] }) {
  return <TimelineStyled>
    <Title title={title} />
    <InnerLayout>
      <ol className="timeline" aria-label={listLabel}>
        {entries.map(entry => <li className="timeline-entry" key={entry.id} data-current={entry.current || undefined}>
          <span className="timeline-badge">{entry.logo && <CompanyLogo src={entry.logo} />}</span>
          <article className="timeline-card">
            <div className="timeline-heading">
              <h3>{entry.title}</h3>
              <p className="timeline-date">{entry.period}</p>
            </div>
            <dl className="timeline-facts">
              {entry.facts.map(({ label, value, url }) => <div key={label}>
                <dt>{label}:</dt>
                <dd>{url ? <ExternalLink href={url}>{value}</ExternalLink> : value}</dd>
              </div>)}
            </dl>
            {entry.note && <p className="timeline-note">{entry.note}</p>}
            {entry.highlights && entry.highlights.length > 0 && <ul className="timeline-highlights">
              {entry.highlights.map(item => <li key={item}>{item}</li>)}
            </ul>}
          </article>
        </li>)}
      </ol>
    </InnerLayout>
  </TimelineStyled>;
}

const TimelineStyled = styled(MainLayout)`
  --badge-size: 3rem;
  .timeline { display: grid; gap: 1.25rem; }
  .timeline-entry { position: relative; display: grid; grid-template-columns: var(--badge-size) minmax(0, 1fr); gap: 1.25rem; }
  .timeline-entry:not(:last-child)::before {
    content: ""; position: absolute; top: calc(var(--badge-size) + .5rem); bottom: -1.25rem; left: calc(var(--badge-size) / 2);
    width: 1px; background: var(--border-color);
  }
  .timeline-badge {
    display: grid; place-items: center; width: var(--badge-size); height: var(--badge-size); padding: .2rem;
    border: 1px solid var(--border-color); border-radius: .75rem; background: var(--background-dark-grey);
    > span { width: 100%; height: 100%; margin: 0; }
  }
  .timeline-entry[data-current] .timeline-badge { border-color: var(--primary-color); }
  .timeline-card { min-width: 0; padding: 1.1rem 1.25rem; border: 1px solid var(--border-color); border-radius: 1rem; background: var(--surface-color); }
  .timeline-heading { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: .25rem 1rem; }
  h3 { color: var(--white-color); font-size: clamp(1.05rem, 1.8vw, 1.2rem); line-height: 1.4; font-weight: 700; overflow-wrap: anywhere; }
  .timeline-date { color: var(--font-light-color); font-size: .9rem; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .timeline-entry[data-current] .timeline-date { color: var(--primary-color); font-weight: 700; }
  .timeline-facts { display: flex; flex-wrap: wrap; gap: .35rem 1.25rem; margin-top: .5rem; font-size: .9rem; line-height: 1.5;
    > div { display: flex; gap: .4rem; min-width: 0; }
    dt { color: var(--font-light-color); }
    dd { color: var(--white-color); font-weight: 600; overflow-wrap: anywhere; }
    a { color: var(--primary-color); text-decoration: underline; text-decoration-color: rgba(var(--primary-color-rgb), .4); text-underline-offset: 3px; }
    a:hover, a:focus-visible { text-decoration-color: currentColor; }
  }
  .timeline-note { margin-top: .4rem; color: var(--font-light-color); font-size: .9rem; }
  .timeline-highlights { display: grid; gap: .45rem; margin-top: .75rem; color: var(--font-light-color); font-size: .95rem; line-height: 1.6;
    li { position: relative; padding-left: 1.1rem; }
    li::before { content: ""; position: absolute; left: 0; top: .65em; width: .4rem; height: .4rem; border-radius: 50%; background: var(--primary-color); }
  }
  @media (max-width: 640px) {
    --badge-size: 2.5rem;
    .timeline-entry { gap: .75rem; }
    .timeline-card { padding: 1rem; }
    .timeline-heading { flex-direction: column; }
    .timeline-date { white-space: normal; }
  }
  @media (max-width: 340px) {
    .timeline-entry { grid-template-columns: minmax(0, 1fr); }
    .timeline-entry::before, .timeline-badge { display: none; }
  }
`;
