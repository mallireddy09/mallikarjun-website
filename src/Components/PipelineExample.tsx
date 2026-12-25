import type { ReactNode } from "react";
import styled from "styled-components";
import type { PipelineExample as Example } from "../data/pipeline";

export default function PipelineExample({ example }: { example: Example }) {
  let content: ReactNode;
  switch (example.kind) {
    case "event":
      content = <><div className="activity-row"><span className="activity-dot" aria-hidden="true" /><div><strong>{example.action}</strong><small>{example.time}</small></div><span className="sample-badge">Event</span></div><pre tabIndex={0}><code>{example.payload}</code></pre></>;
      break;
    case "api":
      content = <><div className="mini-heading">Request</div><div className="request-line"><span className="sample-badge">{example.method}</span><code>{example.endpoint}</code></div><div className="mini-heading response-heading">Response <span className="success-badge">{example.status}</span></div><pre tabIndex={0}><code>{example.response}</code></pre></>;
      break;
    case "table":
      content = <><div className="mini-heading">Table: <code>{example.name}</code></div><div className="table-scroll" tabIndex={0} role="region" aria-label="Customer records"><table><caption className="visually-hidden">Customer database records</caption><thead><tr>{example.columns.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{example.rows.map(r => <tr key={r[0]}>{r.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody></table></div><pre tabIndex={0}><code>{example.query}</code></pre></>;
      break;
    case "ingestion":
      content = <div className="ingestion-example"><div className="source-list">{example.sources.map(s => <span key={s}>{s}</span>)}</div><div className="flow-arrow" aria-hidden="true">↓</div><div className="landing-zone"><strong>{example.destination}</strong><code>{example.path}</code><span className="success-badge">{example.status}</span></div><p className="sample-note">{example.note}</p></div>;
      break;
    case "processing":
      content = <><div className="comparison-grid">{[{ label: "Before", fields: example.before }, { label: "After", fields: example.after }].map(({ label, fields }) => <div className="record-card" key={label}><div className="mini-heading">{label}</div><dl>{fields.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><code>{v}</code></dd></div>)}</dl></div>)}</div><ul className="transform-steps">{example.steps.map(s => <li key={s}>{s}</li>)}</ul></>;
      break;
    case "quality":
      content = <div className="quality-example"><div className="dataset-heading"><code>{example.dataset}</code><span className="success-badge">Ready to use</span></div><div className="dataset-meta"><span>{example.records}</span><span>{example.freshness}</span></div><div className="mini-heading">Quality checks</div><ul className="quality-checks">{example.checks.map(c => <li key={c}><span aria-hidden="true">✓</span>{c}</li>)}</ul><p className="sample-note">{example.owner}</p></div>;
      break;
    case "analytics": {
      const maximum = Math.max(1, ...example.series.map(p => p.value));
      content = <div className="dashboard-example"><div className="dashboard-heading"><strong>{example.title}</strong><span>{example.period}</span></div><dl className="metric-grid">{example.metrics.map(m => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl><div className="mini-heading">Orders by day</div><div role="img" aria-label={`Orders by day: ${example.series.map(p => `${p.day} ${p.value}`).join(", ")}`} className="mini-chart"><div className="chart-columns" aria-hidden="true">{example.series.map(p => <div className="chart-column" key={p.day}><div className="bar-track"><span className={p.day === "Sat" || p.day === "Sun" ? "chart-bar is-highlight" : "chart-bar"} style={{ height: `${(p.value / maximum) * 100}%` }} title={`${p.day}: ${p.value} orders`} /></div><span>{p.day}</span></div>)}</div></div><p className="dashboard-insight">{example.insight}</p></div>;
      break;
    }
    case "ai":
      content = <><section className="ai-assistant" aria-label="AI assistant example"><div className="mini-heading">AI assistant <span className="sample-badge">Generate text</span></div><div className="chat-message user-message"><small>You</small><p>{example.prompt}</p></div><div className="chat-message assistant-message"><small>Assistant</small><p>{example.answer}</p></div></section><section className="prediction-example" aria-label="Machine learning prediction example"><div className="mini-heading">ML prediction</div><p className="learning-path">{example.learning}</p><div className="feature-list" role="group" aria-label="Model inputs">{example.features.map(f => <span key={f}>{f}</span>)}</div><div className="prediction-result">{example.prediction}</div></section></>;
      break;
  }
  return <ExampleStyled data-example-kind={example.kind}>{content}</ExampleStyled>;
}

const ExampleStyled = styled.div`
  min-width: 0; color: var(--ink-primary);
  strong { font-weight: 700; } small { display: block; font-size: 11px; color: var(--ink-secondary); }
  .mini-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; font-size: 13px; font-weight: 700; }
  .sample-badge, .success-badge { display: inline-flex; align-items: center; border-radius: 6px; padding: 4px 8px; font-size: 11px; font-weight: 600; }
  .sample-badge { color: var(--accent-ink); background-color: var(--accent-soft); }
  .success-badge { color: var(--status-ok); background-color: var(--status-ok-bg); }
  .activity-row { display: flex; align-items: center; gap: 10px; padding: 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-md); font-size: 12px; }
  .activity-row > div { flex: 1; min-width: 0; }
  .activity-dot { flex: 0 0 8px; height: 8px; border-radius: 50%; background-color: var(--accent); }
  .activity-row small { margin-top: 4px; }
  .request-line { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); font-size: 12px; }
  .request-line code { overflow-wrap: anywhere; }
  .response-heading { margin-top: 16px; }
  .table-scroll { max-width: 100%; overflow-x: auto; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); }
  table { width: 100%; border-collapse: collapse; font-size: 12px; text-align: left; }
  th, td { padding: 10px 12px; border-bottom: 1px solid var(--border-subtle); }
  th { background-color: var(--accent-soft); font-weight: 700; }
  tr:last-child td { border-bottom: 0; }
  .source-list, .feature-list { display: flex; flex-wrap: wrap; gap: 8px; }
  .source-list { justify-content: center; }
  .source-list span, .feature-list span { padding: 6px 10px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); font-size: 11px; color: var(--ink-secondary); }
  .flow-arrow { text-align: center; color: var(--accent); font-size: 24px; line-height: 1.6; }
  .landing-zone { display: flex; align-items: center; flex-direction: column; gap: 8px; padding: 16px 12px; border: 1px solid var(--accent-border); background-color: var(--accent-soft); border-radius: var(--radius-md); font-size: 13px; }
  .landing-zone code { color: var(--ink-secondary); font-size: 12px; }
  .sample-note { margin-top: 12px; font-size: 12px; line-height: 1.6; color: var(--ink-secondary); }
  .comparison-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .record-card { min-width: 0; padding: 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background-color: var(--surface-raised); }
  .record-card dt { color: var(--ink-secondary); font-size: 11px; overflow-wrap: anywhere; }
  .record-card dd { margin: 4px 0 10px; font-size: 12px; }
  .record-card dl > div:last-child dd { margin-bottom: 0; }
  .transform-steps { display: grid; gap: 6px; margin-top: 12px; font-size: 12px; color: var(--ink-secondary); }
  .transform-steps li { display: flex; align-items: baseline; gap: 8px; }
  .transform-steps li::before { content: ""; flex: 0 0 6px; height: 6px; border-radius: 50%; background-color: var(--accent); transform: translateY(-2px); }
  .dataset-heading { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; justify-content: space-between; font-size: 12px; }
  .dataset-meta { display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 10px 0 20px; font-size: 12px; color: var(--ink-secondary); }
  .quality-checks { display: grid; gap: 10px; font-size: 12px; }
  .quality-checks li { display: flex; align-items: baseline; gap: 8px; }
  .quality-checks span { color: var(--status-ok); }
  .dashboard-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; }
  .dashboard-heading > span { font-size: 11px; color: var(--ink-secondary); }
  .metric-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 14px 0 20px; }
  .metric-grid > div { padding: 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background-color: var(--surface-raised); }
  .metric-grid dt { color: var(--ink-secondary); font-size: 11px; }
  .metric-grid dd { margin: 4px 0 0; font-size: clamp(19px, 4vw, 26px); font-weight: 700; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
  .chart-columns { display: flex; gap: 8px; }
  .chart-column { flex: 1; min-width: 0; display: grid; gap: 8px; text-align: center; color: var(--ink-secondary); font-size: 11px; }
  .bar-track { height: 90px; display: flex; align-items: flex-end; border-bottom: 1px solid var(--border-subtle); }
  .chart-bar { display: block; width: 100%; border-radius: 4px 4px 0 0; background-color: var(--chart-bar); }
  .chart-bar.is-highlight { background-color: var(--accent); }
  .dashboard-insight { margin-top: 14px; padding: 12px; border: 1px solid var(--border-subtle); background-color: var(--surface-raised); border-radius: var(--radius-sm); font-size: 12px; line-height: 1.6; color: var(--ink-secondary); }
  .chat-message { padding: 10px 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); }
  .chat-message p { font-size: 12px; line-height: 1.6; margin-top: 4px; }
  .user-message { margin: 10px 0 8px 18px; background-color: var(--accent-soft); }
  .assistant-message { margin-right: 18px; background-color: var(--surface-raised); }
  .prediction-example { margin-top: 18px; padding-top: 12px; border-top: 1px solid var(--border-subtle); }
  .learning-path { color: var(--ink-secondary); font-size: 12px; margin: 8px 0 10px; }
  .prediction-result { margin-top: 12px; padding: 12px; border-radius: var(--radius-sm); border: 1px solid var(--accent-border); color: var(--accent-ink); background-color: var(--accent-soft); font-size: 14px; font-weight: 700; }
`;
