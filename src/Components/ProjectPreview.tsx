import { memo, useId, useState, type CSSProperties } from "react";
import styled from "styled-components";
import useProjectPlayback from "../hooks/useProjectPlayback";
import { EXPENSE_CATEGORIES, PHONE_DEMO_TABS, PHONE_SCREEN_DURATION, phoneDemoTab, flightFrame, moneyFrame } from "../data/projectDemo";
import { publicAsset } from "../helper/publicAsset";
import portrait from "../img/arjun_image-thumb.webp?no-inline";
import type { ProjectPreviewData } from "../types/portfolio";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const DEPTH_LAYERS = [18, 15, 12, 9, 6, 3];
function wedge(start: number, end: number, radius: number) {
  const point = (angle: number) => `${Math.cos(angle) * radius} ${Math.sin(angle) * radius}`;
  return `M0 0L${point(start)}A${radius} ${radius} 0 ${end - start > Math.PI ? 1 : 0} 1 ${point(end)}Z`;
}

function buildFinanceRender(tab: number) {
  const values = moneyFrame(tab * PHONE_SCREEN_DURATION);
  let angle = -Math.PI / 2;
  const slices = values.pie.map(category => {
    const end = angle + (category.amount / values.spent) * Math.PI * 2;
    const middle = (angle + end) * 0.5;
    const slice = { ...category, start: angle, end, path: wedge(angle, end, 92), offset: `${Math.cos(middle) * 3} ${Math.sin(middle) * 3}` };
    angle = end;
    return slice;
  });
  const spentText = dollars.format(values.spent);
  const savedAmountText = dollars.format(values.saved);
  return {
    values,
    balanceText: dollars.format(values.balance),
    incomeText: dollars.format(values.income),
    spentText,
    savedAmountText,
    savedText: `Saved ${savedAmountText}`,
    billText: `Total bill ${spentText}`,
    mixAttr: values.pie.map(s => s.amount).join(","),
    rowAmounts: values.screens[tab].map(r => dollars.format(r.amount)),
    slices,
  };
}
const PRECOMPUTED_FINANCE_RENDERS = PHONE_DEMO_TABS.map((_, tab) => buildFinanceRender(tab));

export function getCachedFinanceRender(tab: number) {
  return PRECOMPUTED_FINANCE_RENDERS[tab];
}

const FinanceScene = memo(function FinanceScene({ tab }: { tab: number }) {
  const id = `money-${useId().replace(/:/g, "")}`;
  const { values, balanceText, incomeText, spentText, savedAmountText, savedText, billText, mixAttr, rowAmounts, slices } = getCachedFinanceRender(tab);
  const rows = values.screens[tab];
  const activeTabLabel = PHONE_DEMO_TABS[tab];

  return <div className="finance-scene finance-layout">
    <div className="finance-summary">
      <strong>{activeTabLabel}</strong>
      <dl className="finance-totals">
        <div><dt>Income</dt><dd><strong className="metric-income">{incomeText}</strong></dd></div>
        <div><dt>Total bills</dt><dd><strong className="metric-spent metric-balance">{spentText}</strong></dd></div>
        <div><dt>Saved</dt><dd><strong className="metric-saved">{savedAmountText}</strong></dd></div>
      </dl>
      <svg className="finance-chart" viewBox="0 0 220 162" focusable="false" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-pie-sheen`} x2=".3" y2="1"><stop stopColor="#ffffff" stopOpacity=".3"/><stop offset=".5" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#00133d" stopOpacity=".12"/></linearGradient>
        </defs>
        <ellipse cx="110" cy="134" rx="88" ry="13" fill="#34649e" opacity=".18"/>
        <g className="spending-pie" data-mix={mixAttr} transform="translate(110 76) scale(.92 .61)">
          <g className="pie-depths">{DEPTH_LAYERS.map(depth => <g key={depth} transform={`translate(0 ${depth})`}>{slices.map(s => <path key={s.name} d={s.path} transform={`translate(${s.offset})`} fill={s.depth}/>)}</g>)}</g>
          <g className="pie-tops">{slices.map(s => <g key={s.name} data-category={s.name} transform={`translate(${s.offset})`}>
            <path className="spending-slice" data-amount={s.amount} data-start={s.start} data-end={s.end} d={s.path} fill={s.color} stroke="#eef7ff" strokeWidth="1.2" strokeLinejoin="round"/>
            <path d={s.path} fill={`url(#${id}-pie-sheen)`}/>
          </g>)}</g>
        </g>
      </svg>
      <ul className="expense-list">
        {rows.map((row, i) => <li key={row.name}>
          <span className="expense-swatch" style={{ backgroundColor: values.pie[i].color }} aria-hidden="true" />
          <span className="expense-name">{row.name}</span>
          <span className="expense-amount">{rowAmounts[i]}</span>
        </li>)}
      </ul>
    </div>

    <svg className="phone-artwork" viewBox="0 0 264 466" focusable="false" aria-hidden="true">
      <defs>
        <clipPath id={`${id}-avatar`}><circle cx="195" cy="67" r="13"/></clipPath>
        <linearGradient id={`${id}-phone`} x2="1" y2=".5"><stop stopColor="#080e18"/><stop offset=".55" stopColor="#7b8b9c"/><stop offset=".65" stopColor="#1d2e42"/><stop offset="1" stopColor="#070b12"/></linearGradient>
        <linearGradient id={`${id}-balance`} x2=".7" y2="1"><stop stopColor="#18334b"/><stop offset="1" stopColor="#07131e"/></linearGradient>
        <linearGradient id={`${id}-nav`} x2="0" y2="1"><stop stopColor="#50565c"/><stop offset="1" stopColor="#2e343a"/></linearGradient>
        <linearGradient id={`${id}-expense`} x2=".4" y2="1"><stop stopColor="#0b6b58"/><stop offset="1" stopColor="#074d40"/></linearGradient>
      </defs>
      <ellipse cx="132" cy="452" rx="102" ry="11" fill="#315b89" opacity=".2"/>
      <g className="finance-phone" transform="translate(132 232) rotate(4) translate(-116 -219)">
        <rect className="phone-metal-edge" x="8" y="6" width="232" height="438" rx="38" fill={`url(#${id}-phone)`} stroke="#8095a9" strokeWidth="2"/>
        <rect width="232" height="438" rx="38" fill="#09111a" stroke="#445a6e" strokeWidth="2"/><path d="M36 3h157q36 0 36 36v350" fill="none" stroke="#bfdae8" strokeOpacity=".5" strokeWidth="1.2"/>
        <rect x="9" y="9" width="214" height="420" rx="30" fill="#f8fbff"/><path d="M-1 101v27m0 9v24m235-51v35" stroke="#65798c" strokeWidth="3" strokeLinecap="round"/>
        <rect x="78" y="15" width="77" height="15" rx="8" fill="#080e15"/><text x="25" y="29" fontSize="8" fontWeight="700" fill="#1c334b">9:41</text>
        <path d="M175 24v4m4-6v6m4-8v8" stroke="#182e44" strokeWidth="2"/><rect x="191" y="21" width="14" height="7" rx="2" fill="none" stroke="#182e44"/><path d="M193 23h9v3h-9z" fill="#182e44"/>
        <text x="23" y="61" fontSize="9" fill="#6a8096">Good afternoon,</text><text x="23" y="79" fontSize="14" fontWeight="800" fill="#13304c">Mallikarjun</text>
        <image className="phone-profile-photo" href={portrait} x="182" y="54" width="26" height="26" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-avatar)`}/><circle cx="195" cy="67" r="13" fill="none" stroke="#9cc9ec" strokeWidth="1"/>
        <rect x="21" y="99" width="190" height="95" rx="12" fill={`url(#${id}-balance)`}/>
        <text x="34" y="120" fontSize="9" fill="#b7cedd">Total balance</text><text className="phone-balance" x="33" y="149" fontSize="23" fontWeight="800" fill="#fff">{balanceText}</text>
        <text className="phone-saved" x="34" y="177" fontSize="8" fill="#57d0b2">{savedText}</text>
        <path d={`M131 178 145 ${171 - values.expenses[1] / 60} 159 174 175 ${160 - values.expenses[2] / 45} 198 163`} fill="none" stroke="#5cc8ff" strokeWidth="1.6"/>
        <g className="phone-demo-screen" data-screen={activeTabLabel} key={tab}>
          <text className="phone-screen-title" x="23" y="218" fontSize="13" fontWeight="800" fill="#173b5a">{activeTabLabel}</text>
          <text className="phone-bill-total" x="208" y="217" textAnchor="end" fontSize="7" fontWeight="700" fill="#197c6b">{billText}</text>
          {rows.map((row, i) => <g className="phone-demo-row" data-amount={row.amount} key={row.name} transform={`translate(22 ${232 + i * (tab === 0 ? 32 : 41)})`}>
            <rect width="188" height={tab === 0 ? 29 : 36} rx="8" fill="#fff"/><circle cx="16" cy={tab === 0 ? 15 : 18} r="11" fill={EXPENSE_CATEGORIES[i].color} fillOpacity=".15"/>
            {tab === 0 ? <text x="16" y="18" textAnchor="middle" fontSize="9" fontWeight="800" fill={EXPENSE_CATEGORIES[i].depth}>{row.name[0]}</text>
              : tab === 1 ? <g transform="translate(8 10)" fill="none" stroke={EXPENSE_CATEGORIES[i].depth} strokeWidth="1.3" strokeLinejoin="round"><path d={i === 0 ? "m0 7 8-7 8 7m-13-2v11h10V5M6 16v-6h4v6" : i === 1 ? "M1 4h14l-1 12H2ZM5 5V3a3 3 0 0 1 6 0v2" : "M0 11h16M3 11l3-8h4l3 8M8 0v3m-6-1 2 2m10-2-2 2M3 15h10"}/></g>
              : <path d="m11 18 3 3 7-7" fill="none" stroke={EXPENSE_CATEGORIES[i].depth} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>}
            <text className="phone-row-name" x="33" y={tab === 0 ? 12 : 15} fontSize="9.4" fontWeight="700" fill="#27465f">{row.name}</text>
            <text x="33" y={tab === 0 ? 23 : 27} fontSize="6.4" fill="#7890a3">{row.detail}</text>
            <text className="phone-row-amount" x="180" y={tab === 0 ? 18 : 22} textAnchor="end" fontSize="9.5" fontWeight="800" fill="#197c6b">{rowAmounts[i]}</text>
          </g>)}
        </g>
        <g className="phone-add-expense" transform="translate(111 365)">
          <rect y="2" width="99" height="18" rx="9" fill="#087c68" opacity=".35"/><rect width="99" height="18" rx="9" fill={`url(#${id}-expense)`} stroke="#74ddc1" strokeWidth=".5"/>
          <path d="m9 5 1-1 1 1 1-1 1 1 1-1v10l-1-1-1 1-1-1-1 1-1-1Zm2 2h2m-2 2h2m-2 2h2" fill="none" stroke="#fff" strokeWidth=".7"/><text x="21" y="12" fontSize="8" fontWeight="700" fill="#fff">Add expense</text>
        </g>
        <g className="phone-bottom-nav" data-active-tab={activeTabLabel} transform="translate(19 389)">
          <rect y="2" width="194" height="30" rx="15" fill="#141a20" opacity=".3"/><rect width="194" height="30" rx="15" fill={`url(#${id}-nav)`} stroke="#747c84" strokeWidth=".7"/>
          <rect className="phone-nav-selection" style={{ transform: `translateX(${tab * 48.3}px)` }} x="2" y="2" width="47" height="26" rx="13" fill="#20272c" stroke="#535d64" strokeWidth=".5"/>
          <g fill="#fff"><circle cx="25" cy="9" r="2.6"/><path d="M20 17q0-6 5-6t5 6Z"/></g>
          <g fill="none" stroke="#fff" strokeWidth="1.1" strokeLinecap="round"><circle cx="71" cy="9" r="2.4"/><circle cx="77" cy="8" r="2.6"/><path d="M66 17q0-6 5-6m1 6q0-6 5-6t5 6Z"/><rect x="117" y="5" width="11" height="12" rx="2"/><path d="m118 12 3-3 2 4 4-5"/></g>
          <g className="phone-search-icon" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round"><circle cx="169" cy="10" r="4.2"/><path d="m172 13 4 4"/></g>
          {["Friends", "Groups", "Activity", "Search"].map((label, i) => <text key={label} x={25 + i * 48.3} y="25" textAnchor="middle" fontSize="6.7" fill="#fff">{label}</text>)}
        </g>
        <path d="M85 424h63" stroke="#152a3f" strokeWidth="3" strokeLinecap="round"/>
      </g>
    </svg>
  </div>;
});

export default function ProjectPreview(props: ProjectPreviewData) {
  return <ProjectPreviewScene key={props.kind === "rocket" ? `rocket:${props.image}` : props.kind} {...props} />;
}

function ProjectPreviewScene(props: ProjectPreviewData) {
  const { kind } = props;
  const [backdropLoaded, setBackdropLoaded] = useState(false);
  const [rocketLoaded, setRocketLoaded] = useState(false);
  const { ref, running, time } = useProjectPlayback(kind === "finance" || (backdropLoaded && rocketLoaded), kind === "rocket");
  let scene: React.ReactElement;
  if (kind === "finance") {
    scene = <FinanceScene tab={phoneDemoTab(time)} />;
  } else {
    const flight = flightFrame(time);
    scene = <div className="flight-layout">
      <div className="flight-stage">
        <img className="flight-backdrop" onLoad={() => setBackdropLoaded(true)} onError={() => setBackdropLoaded(false)} src={props.image} alt="" width="1200" height="800" loading="lazy" decoding="async"/>
        <div className="flight-shade"/>
        <div className="rocket-rig" style={{ transform: `translate(-50%, ${-135 * flight.height}%)` }}>
          <span className="rocket-flame" style={{ opacity: flight.engine, transform: `scaleY(${.3 + flight.engine})` }}/>
          <img className="rocket-cutout" onLoad={() => setRocketLoaded(true)} onError={() => setRocketLoaded(false)} src={publicAsset("/images/3d/spacex-rocket-live.webp")} alt="" width="384" height="576" loading="lazy" decoding="async"/>
        </div>
        {[-1, 1].map(d => <div key={d} className={`pad-smoke ${d < 0 ? "smoke-left" : "smoke-right"}`} style={{ opacity: flight.smoke, transform: `translateX(${d * (60 - flight.smoke * 40)}%) scale(${2 - flight.smoke})` }}/>)}
        <div className="flight-progress"><span style={{ width: `${flight.progress * 100}%` }}/></div>
      </div>
      <div className="flight-metrics">
        <div className="flight-stat">
          <span>Phase</span>
          <strong className="flight-phase" data-phase={flight.phase}>{flight.phase}</strong>
        </div>
        <div className="flight-stat">
          <span>Altitude</span>
          <strong className="flight-altitude">{flight.altitude.toLocaleString()} <span>m</span></strong>
        </div>
        <div className="flight-stat">
          <span>Vertical speed</span>
          <strong className="flight-speed">{flight.speed} <span>m/s</span></strong>
        </div>
      </div>
    </div>;
  }
  return <PreviewStyled ref={ref} className="project-preview" data-preview={kind} data-running={running} aria-hidden="true" style={{ "--project-play-state": running ? "running" : "paused" } as CSSProperties}>
    {scene}
  </PreviewStyled>;
}

const PreviewStyled = styled.div`
  container-type: inline-size;
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  isolation: isolate;
  background-color: var(--surface-panel);
  color: var(--ink-primary);
  &, & *, & *::before, & *::after { animation-play-state: var(--project-play-state, paused) !important; }
  svg text { font-family: var(--font-sans); font-variant-numeric: tabular-nums; }
  .phone-demo-screen { animation: phone-screen-appear .4s ease-out both; }
  .phone-nav-selection { transition: transform .4s ease-in-out; }
  @keyframes phone-screen-appear { from { opacity: 0; } to { opacity: 1; } }

  .finance-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: center;
    gap: 16px;
    padding: 16px;
    min-height: 100%;
    background-color: var(--surface-panel);
  }
  .finance-summary {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    > strong {
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.3;
      color: var(--ink-primary);
    }
  }
  .finance-totals {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(5.25rem, 1fr));
    gap: 8px;
    > div {
      min-width: 0;
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-subtle);
      background-color: var(--surface-chip);
    }
    dt {
      font-size: 0.75rem;
      line-height: 1.3;
      color: var(--ink-secondary);
    }
    dd {
      margin-top: 2px;
      min-width: 0;
    }
    strong {
      display: block;
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.3;
      font-variant-numeric: tabular-nums;
      color: var(--ink-primary);
      overflow-wrap: anywhere;
    }
  }
  .finance-chart {
    display: block;
    width: min(100%, 220px);
    height: auto;
    margin-inline: auto;
  }
  .expense-list {
    display: grid;
    gap: 6px;
    min-width: 0;
    li {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      font-size: 0.875rem;
      line-height: 1.35;
    }
  }
  .expense-swatch {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .expense-name {
    flex: 1 1 auto;
    min-width: 0;
    font-size: 0.875rem;
    color: var(--ink-primary);
    overflow-wrap: anywhere;
  }
  .expense-amount {
    flex: none;
    font-size: 0.875rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--ink-secondary);
  }
  .phone-artwork {
    display: none;
    width: 100%;
    max-width: 220px;
    height: auto;
    justify-self: center;
  }
  @container (min-width: 34rem) {
    .finance-layout {
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
      padding: 20px;
    }
    .phone-artwork { display: block; }
  }

  .flight-layout {
    display: flex;
    flex-direction: column;
    height: 100%;
    background-color: var(--surface-panel);
  }
  .flight-stage {
    position: relative;
    flex: 1 1 auto;
    min-height: 196px;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background-color: var(--surface-raised);
  }
  .flight-backdrop { display: block; width: 100%; height: 100%; object-fit: cover; }
  .flight-shade { position: absolute; inset: 0; background: linear-gradient(transparent 68%, var(--surface-overlay)); pointer-events: none; }
  .rocket-rig { position: absolute; left: 50%; top: 3%; width: 36%; height: 76%; }
  .rocket-cutout { display: block; position: relative; z-index: 1; width: 100%; height: 100%; object-fit: contain; }
  .rocket-flame { position: absolute; left: 44%; top: 89%; width: 12%; height: 20%; transform-origin: center top; border-radius: 45% 45% 50% 50%; background: radial-gradient(ellipse at 50% 10%, #fff 15%, #ffec8b 36%, #ffae27 60%, #ff7d0800 75%); filter: drop-shadow(0 0 8px #ffbb48); }
  .pad-smoke { position: absolute; top: 71%; left: 44%; width: 20%; height: 11%; border-radius: 50%; background: radial-gradient(ellipse, #fff9, #edf4ff44 45%, transparent 72%); filter: blur(3px); pointer-events: none; }
  .flight-progress { position: absolute; bottom: 0; height: 3px; width: 100%; background: var(--border-subtle); }
  .flight-progress span { display: block; height: 100%; background: var(--accent); }
  .flight-metrics {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7.25rem, 1fr));
    gap: 10px 12px;
    padding: 12px 16px;
    border-top: 1px solid var(--border-subtle);
    background-color: var(--surface-panel);
  }
  .flight-stat {
    min-width: 0;
    > span {
      display: block;
      font-size: 0.75rem;
      line-height: 1.3;
      color: var(--ink-secondary);
    }
    strong {
      display: block;
      margin-top: 2px;
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.3;
      font-variant-numeric: tabular-nums;
      color: var(--ink-primary);
      overflow-wrap: anywhere;
      span { font-size: 0.8em; font-weight: 600; color: var(--ink-secondary); }
    }
  }
  @media (prefers-reduced-motion: reduce) { &, & *, & *::before, & *::after { animation: none !important; transition: none !important; } }
`;
