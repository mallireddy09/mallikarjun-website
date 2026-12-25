import styled from "styled-components";

export default styled.div`
  container-type: inline-size;
  position: relative;
  --gap: 16px;
  --signal: var(--accent-ink);
  --panel: var(--surface-panel);
  --selected: var(--surface-selected);
  --line: var(--border-panel);
  --chip: var(--surface-chip);
  --muted: var(--ink-panel-muted);
  color: var(--ink-primary);
  overflow-wrap: anywhere;
  .skills-title { display: flex; align-items: center; gap: 16px; }
  .skills-title > .reveal { min-width: 0; }
  .skills-ball { flex: none; width: clamp(88px, 24cqi, 144px); margin-block: -12px; }
  .skills-ball canvas { display: block; width: 100%; aspect-ratio: 1; }
  .skills-heading-row p { margin-top: 4px; color: var(--muted); }
  h3 {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--muted);
    margin-bottom: 12px;
  }
  .pipeline { margin: 28px 0 12px; }
  .stage-tabs, .pipeline-flow, .skill-matrix {
    display: grid;
    gap: var(--gap);
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .stage-tabs button, .skill-matrix .skill-category {
    min-width: 0;
    padding: 16px;
    border: 1px solid var(--line);
    border-radius: var(--radius-md);
    background: var(--panel);
  }
  .stage-tabs button {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    padding: 14px 16px;
    border-radius: var(--radius-md);
    background: var(--panel);
    text-align: left;
    color: inherit;
    cursor: pointer;
    font: inherit;
    transition: transform .22s var(--ease-out), background-color .18s var(--ease-out), border-color .18s var(--ease-out);
    &[aria-selected="true"] {
      background: var(--selected);
      color: var(--ink-primary);
      border-color: var(--accent-border);
      transform: translateY(-2px);
    }
    &:hover, &:focus-visible { border-color: var(--signal); transform: translateY(-2px); }
    &:active { transform: translateY(-1px) scale(.985); }
    &:last-child .stage-arrow { --arrow-rise: -6px; }
  }
  .stage-image { display: block; grid-column: 1 / -1; width: 44px; height: 44px; }
  .stage-name { min-width: 0; font-size: clamp(1.0625rem, 1.75cqi, 1.3rem); font-weight: 500; line-height: 1.25; letter-spacing: -0.015em; }
  .stage-arrow { display: inline-flex; align-items: center; justify-content: center; color: currentColor; opacity: .88; }
  .stage-sheen {
    position: absolute;
    inset: -40% auto -40% 0;
    width: 40%;
    z-index: -1;
    pointer-events: none;
    opacity: 0;
    background: linear-gradient(90deg, transparent, var(--accent-soft), transparent);
    transform: translateX(-170%) skewX(-20deg);
  }
  .pipeline-flow { position: relative; align-items: center; height: 28px; }
  .flow-track {
    position: absolute;
    inset-inline: calc((100% - 3 * var(--gap)) / 8);
    height: 2px;
    overflow: hidden;
    background: color-mix(in srgb, var(--signal) 62%, var(--panel));
  }
  .flow-packet { display: block; width: 20%; height: 100%; background: var(--signal); }
  .flow-node {
    position: relative;
    justify-self: center;
    width: 10px;
    height: 10px;
    background: var(--signal);
    border-radius: 50%;
    &.is-active { outline: 4px solid color-mix(in srgb, var(--signal) 20%, transparent); }
  }
  @media (prefers-reduced-motion: no-preference) {
    .stage-clicked .stage-sheen { animation: select-stage .72s var(--ease-out) 1; }
    .stage-arrow.is-moving { animation: stage-arrow-flow .58s ease-in-out 1 forwards; }
    .flow-packet { animation: stream 3.6s linear infinite; }
    @keyframes select-stage { 0% { transform: translateX(-170%) skewX(-20deg); opacity: 0; } 25% { opacity: 1; } 100% { transform: translateX(400%) skewX(-20deg); opacity: 0; } }
    @keyframes stage-arrow-flow { 0% { transform: translate(0, 0); opacity: .9; } 40% { transform: translate(8px, var(--arrow-rise, 0px)); opacity: .9; } 100% { transform: translate(18px, var(--arrow-rise, 0px)); opacity: 0; } }
    @keyframes stream { from { transform: translateX(-100%); } to { transform: translateX(500%); } }
  }
  @media (prefers-reduced-motion: reduce) {
    .stage-arrow.is-moving { opacity: 0; }
    .stage-tabs button { transition: none; }
  }
  .stage-content:not([hidden]) {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr) auto;
    align-items: center;
    gap: 20px 32px;
    margin: 12px 0 28px;
    padding: 24px 28px;
    border: 1px solid color-mix(in srgb, var(--signal) 42%, var(--line));
    border-radius: var(--radius-md);
    background: var(--panel);
    h4 {
      color: var(--ink-primary);
      font-size: clamp(1.375rem, 2.2cqi, 1.85rem);
      font-weight: 600;
      line-height: 1.22;
      letter-spacing: -0.025em;
      min-width: 0;
    }
    p {
      font-size: 1rem;
      line-height: 1.65;
      color: var(--muted);
      max-width: 58ch;
      min-width: 0;
    }
    button {
      align-self: center;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      color: var(--muted);
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      min-width: 44px;
      height: 44px;
      cursor: pointer;
      transition: color .15s var(--ease-out), border-color .15s var(--ease-out), background-color .15s var(--ease-out);
      &:hover, &:focus-visible { color: var(--signal); border-color: var(--line); background: var(--selected); }
    }
  }
  .typed-text { display: block; position: relative; }
  .type-reserve { display: block; visibility: hidden; }
  .type-visible { position: absolute; inset: 0; }
  .typing-caret { display: inline-block; height: .9em; width: 2px; margin-left: 2px; vertical-align: -.08em; background-color: var(--signal); animation: typing-blink .6s steps(1) infinite; }
  @keyframes typing-blink { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .typing-caret { animation: none; } }
  .skill-matrix { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  h4 { font-size: 1rem; line-height: 1.4; font-weight: 700; }
  .skill-category h4 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
    svg { flex: none; color: var(--signal); }
  }
  .skill-links { display: flex; flex-wrap: wrap; gap: 0 5px; }
  .skill-links a {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 100%;
    min-height: 44px;
    padding: 10px 8px;
    font-size: .8125rem;
    line-height: 1.4;
    font-weight: 600;
    color: var(--ink-primary);
    /* Keep a compact visual outline within a full-height tap target. */
    &::before {
      content: "";
      position: absolute;
      inset: 6px 0;
      z-index: -1;
      background: var(--chip);
      border-radius: 16px;
      border: 1px solid var(--line);
      transition: border-color .15s var(--ease-out), background-color .15s var(--ease-out);
    }
    &:hover::before, &:focus-visible::before { background: var(--selected); border-color: var(--signal); }
    span { min-width: 0; }
    svg, img { flex: none; width: 16px; height: 16px; object-fit: contain; }
    svg { color: var(--muted); }
    img[src$="/python.png"] { transform: scale(1.15); }
    img:is([src$="/kafka.svg"], [src$="/dataform.svg"], [src$="/aws.svg"], [src$="/opensearch.svg"], [src$="/tableau.png"]) {
      background: var(--surface-thumb);
      border-radius: 4px;
      padding: 1px;
    }
    img[src$="/aws.svg"] { width: 22px; }
    .light-theme & img[src$="/react.png"] { background: var(--surface-icon-dark); border-radius: 4px; }
  }
  @container (max-width: 55rem) {
    .skill-matrix { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container (max-width: 46rem) {
    .stage-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .pipeline-flow { display: none; }
    .pipeline { margin-bottom: 28px; }
    .stage-content:not([hidden]) {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 10px 12px;
      padding: 18px 18px 20px;
      h4 { grid-column: 1; grid-row: 1; }
      button { grid-column: 2; grid-row: 1; margin: -6px -8px -6px 0; }
      p { grid-column: 1 / -1; grid-row: 2; }
    }
  }
  @container (max-width: 36rem) {
    .skill-matrix { grid-template-columns: minmax(0, 1fr); gap: 12px; }
    .stage-tabs { gap: 10px; }
    .stage-tabs button { padding: 12px 14px; gap: 6px; }
    .stage-image { width: 38px; height: 38px; }
    .stage-name { font-size: 1rem; }
  }
  @container (max-width: 24rem) {
    .stage-tabs button { grid-template-columns: minmax(0, 1fr); }
    .stage-image { grid-area: 1 / 1; }
    .stage-arrow { grid-area: 1 / 1; justify-self: end; align-self: start; }
    .stage-name { grid-area: 2 / 1; }
  }
  @container (max-width: 19rem) {
    .stage-tabs { grid-template-columns: minmax(0, 1fr); }
  }
`;
