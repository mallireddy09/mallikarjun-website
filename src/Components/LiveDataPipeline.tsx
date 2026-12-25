import styled, { css } from "styled-components";
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "./ui/Icons";
import ModalDialog from "./ui/ModalDialog";
import HoverPopover from "./ui/HoverPopover";
import { PIPELINE_EXAMPLES, type PipelineStageId } from "../data/pipeline";
import PipelineExample from "./PipelineExample";
import PipelineArtwork, { type PipelineArtworkKind } from "./PipelineArtwork";
import { HOVER_PREVIEW_QUERY } from "../styles/media";
import useHeroPreviewRegion from "../hooks/useHeroPreviewRegion";

const CONNECTIONS = ["M100 70 C100 94 300 82 300 104", "M300 70 V104", "M500 70 C500 94 300 82 300 104", "M300 168 V200", "M300 264 V296", "M300 360 C300 382 160 370 160 392", "M300 360 C300 382 440 370 440 392"];
const NODES: { id: PipelineStageId; x: number; y: number; width: number; label: string; icon: PipelineArtworkKind }[] = [
  { id: "events", x: 20, y: 6, width: 160, label: "EVENTS", icon: "events" }, { id: "api", x: 220, y: 6, width: 160, label: "APIs", icon: "api" },
  { id: "databases", x: 404, y: 6, width: 192, label: "DATABASES", icon: "database" }, { id: "ingestion", x: 190, y: 104, width: 220, label: "INGESTION", icon: "ingest" },
  { id: "processing", x: 155, y: 200, width: 290, label: "STREAM + PROCESS", icon: "process" }, { id: "trusted", x: 180, y: 296, width: 240, label: "TRUSTED DATA", icon: "trusted" },
  { id: "analytics", x: 60, y: 392, width: 200, label: "ANALYTICS", icon: "observe" }, { id: "ai", x: 340, y: 392, width: 200, label: "AI / ML", icon: "ai" },
];

function ExampleContent({ id, prefix, onClose, autoFocus = false }: { id: PipelineStageId; prefix: string; onClose: () => void; autoFocus?: boolean }) {
  const example = PIPELINE_EXAMPLES[id];
  return <>
    <div id={`${prefix}-heading`} className="example-title">
      <h2 id={`${prefix}-title`}>{example.title}</h2>
      <button type="button" className="close-example-btn" onClick={onClose} aria-label="Close example" data-autofocus={autoFocus ? "" : undefined}>
        <CloseIcon />
      </button>
    </div>
    <div data-modal-content="" className="example-body" role="region" aria-label={`${example.title} example details`} tabIndex={autoFocus ? 0 : undefined}>
      <p id={`${prefix}-definition`} className="example-definition">{example.definition}</p>
      <h3 className="example-format">Example <span>{example.format}</span></h3>
      <PipelineExample example={example.example} />
    </div>
  </>;
}

export default function LiveDataPipeline() {
  const [selectedId, setSelectedId] = useState<PipelineStageId | null>(null);
  const [keyboardInput, setKeyboardInput] = useState(false);
  const [hovered, setHovered] = useState<{ id: PipelineStageId; element: SVGGElement } | null>(null);
  const previewRegion = useHeroPreviewRegion(hovered !== null, hovered?.element);
  const closeTimer = useRef<number | undefined>(undefined), hoverEnabled = useRef(true);

  useEffect(() => {
    const pointer = () => setKeyboardInput(false);
    const keyboard = (e: KeyboardEvent) => { if (e.key === "Tab") setKeyboardInput(true); };
    const closeOnResize = () => { window.clearTimeout(closeTimer.current); setHovered(null); };
    window.addEventListener("pointerdown", pointer, true);
    window.addEventListener("keydown", keyboard, true);
    window.addEventListener("resize", closeOnResize);
    return () => {
      window.clearTimeout(closeTimer.current);
      window.removeEventListener("pointerdown", pointer, true);
      window.removeEventListener("keydown", keyboard, true);
      window.removeEventListener("resize", closeOnResize);
    };
  }, []);

  const cancelHoverClose = () => window.clearTimeout(closeTimer.current);
  const scheduleHoverClose = () => { cancelHoverClose(); closeTimer.current = window.setTimeout(() => setHovered(null), 250); };
  const showHover = (id: PipelineStageId, element: SVGGElement, moved = false) => {
    if (!window.matchMedia(HOVER_PREVIEW_QUERY).matches) return;
    cancelHoverClose();
    if (moved) hoverEnabled.current = true;
    if (selectedId === null && hoverEnabled.current) setHovered(c => c?.id === id && c.element === element ? c : { id, element });
  };
  const openExample = (id: PipelineStageId) => { cancelHoverClose(); hoverEnabled.current = false; setHovered(null); setSelectedId(id); };

  return <>
    <DiagramStyled className="hero-art" data-input={keyboardInput ? "keyboard" : "pointer"}>
      <svg viewBox="0 0 600 468" role="group" aria-label="From raw events to reliable intelligence" aria-describedby="live-pipeline-description">
        <desc id="live-pipeline-description">Events, APIs, and databases flow into ingestion, stream and process, then trusted data, which powers analytics and AI and machine learning. Hover over a stage for a definition and example, or select it using touch or the keyboard.</desc>
        <defs>
          <linearGradient id="pipeline-node-glass" x2=".6" y2="1"><stop stopColor="var(--diagram-face-top)" /><stop offset=".45" stopColor="var(--diagram-face-middle)" /><stop offset="1" stopColor="var(--diagram-face-bottom)" /></linearGradient>
          <linearGradient id="pipeline-node-depth" x2="0" y2="1"><stop stopColor="var(--diagram-depth-top)" /><stop offset="1" stopColor="var(--diagram-depth-bottom)" /></linearGradient>
          <linearGradient id="pipeline-node-sheen" x2=".2" y2="1"><stop stopColor="#fff" stopOpacity=".2" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <linearGradient id="pipeline-node-bevel" x2=".8" y2="1"><stop stopColor="var(--diagram-accent)" stopOpacity=".85" /><stop offset=".45" stopColor="#fff" stopOpacity=".08" /><stop offset="1" stopColor="var(--diagram-accent)" stopOpacity=".35" /></linearGradient>
        </defs>
        {CONNECTIONS.map((path, index) => <g key={path}>
          <path className="connection-depth" d={path} fill="none" /><path className="connection" d={path} fill="none" />
          <path className="connection-flow" d={path} fill="none" style={{ animationDelay: `${index * -0.35}s` }} />
          <circle className="data-pulse" r="4"><animateMotion path={path} dur={index < 3 ? "2.8s" : "2s"} begin={`${index * -0.4}s`} repeatCount="indefinite" /></circle>
        </g>)}
        {NODES.map(({ x, y, width, label, icon, id }) => <g key={id} className="pipeline-node" transform={`translate(${x} ${y})`} role="button" tabIndex={0}
          aria-label={PIPELINE_EXAMPLES[id].title} aria-haspopup="dialog" onClick={() => openExample(id)}
          onPointerEnter={e => { if (e.pointerType === "mouse") showHover(id, e.currentTarget); }} onPointerMove={e => { if (e.pointerType === "mouse") showHover(id, e.currentTarget, true); }} onPointerLeave={scheduleHoverClose}
          onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setKeyboardInput(true); openExample(id); } }}>
          <g className="node-visual">
            <rect className="node-depth" y="8" width={width} height="64" rx="15" /><rect className="node-face" width={width} height="64" rx="15" />
            <rect className="node-sheen" x="2" y="2" width={width - 4} height="29" rx="13" /><rect className="node-bevel" x="2" y="2" width={width - 4} height="60" rx="13" />
            <path className="node-highlight" d={`M16 1 H${width - 16}`} /><g transform="translate(10 8) scale(.48)"><PipelineArtwork kind={icon} /></g><text x="66" y="38">{label}</text>
          </g>
          <rect className="node-hit-area" y="-6" width={width} height="78" />
        </g>)}
      </svg>
    </DiagramStyled>
    <HoverPopover
      open={hovered !== null && previewRegion !== null}
      role="dialog"
      ariaLabelledBy="pipeline-hover-title"
      ariaDescribedBy="pipeline-hover-definition"
      region={previewRegion}
      placement="top-end"
      zIndex={10}
      onPointerEnter={cancelHoverClose}
      onPointerLeave={scheduleHoverClose}
      onClose={() => { hoverEnabled.current = false; setHovered(null); }}
    >
      {hovered && (
        <HoverSurface
          style={previewRegion ? { "--preview-width": `${Math.min(360, previewRegion.width)}px`, "--preview-height": `${previewRegion.height}px` } as React.CSSProperties : undefined}
        >
          <ExampleContent id={hovered.id} prefix="pipeline-hover" onClose={() => setHovered(null)} />
        </HoverSurface>
      )}
    </HoverPopover>
    <StyledExampleDialog
      open={selectedId !== null}
      onClose={() => setSelectedId(null)}
      ariaLabelledBy="pipeline-example-title"
      ariaDescribedBy="pipeline-example-definition"
      maxWidth="sm"
    >
      {selectedId !== null && <ExampleContent id={selectedId} prefix="pipeline-example" onClose={() => setSelectedId(null)} autoFocus />}
    </StyledExampleDialog>
  </>;
}

const exampleStyles = css`
  .example-title {
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
    padding: 16px 24px; border-bottom: 1px solid var(--border-subtle);
    h2 { font-size: 1.25rem; font-weight: 700; color: var(--ink-primary); line-height: 1.3; }
  }
  .close-example-btn {
    display: inline-flex; align-items: center; justify-content: center;
    min-width: 44px; min-height: 44px; border: 0; border-radius: var(--radius-sm);
    background: transparent; color: var(--ink-primary); cursor: pointer;
    transition: background-color 0.2s var(--ease-out);
    &:hover { background-color: var(--surface-raised); }
  }
  .example-body {
    flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;
    padding: 20px 24px 24px;
    &:focus-visible { outline-offset: -3px; }
  }
  .example-definition { color: var(--ink-secondary); line-height: 1.65; margin-bottom: 20px; }
  .example-format {
    display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 16px;
    font-size: 1rem; font-weight: 600; color: var(--ink-primary); margin-bottom: 12px;
    span { font-size: 0.8125rem; font-weight: 500; color: var(--accent-ink); }
  }
  pre {
    max-width: 100%; overflow-x: auto; padding: 16px; margin-bottom: 8px;
    border-radius: var(--radius-md); border: 1px solid var(--border-subtle);
    background-color: var(--surface-raised); color: var(--ink-primary);
    font-size: 0.8125rem; line-height: 1.65; tab-size: 2;
  }
  code { font-family: var(--font-mono); }
  @media (max-width: 480px) { pre { padding: 12px; font-size: 0.75rem; } }
`;

const StyledExampleDialog = styled(ModalDialog)`
  ${exampleStyles}
`;

const HoverSurface = styled.div`
  width: min(var(--preview-width, 360px), calc(100vw - 32px));
  max-height: min(var(--preview-height, 560px), 560px, calc(100dvh - 32px));
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--border-subtle) transparent;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-subtle);
  background-color: var(--surface-canvas);
  color: var(--ink-primary);
  box-shadow: var(--shadow-panel);
  ${exampleStyles}
  .example-title { padding: 12px 16px; h2 { font-size: 1.125rem; } }
  .example-body { padding: 14px 16px 16px; }
  .example-definition { font-size: 0.875rem; line-height: 1.6; margin-bottom: 16px; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; }
`;

const DiagramStyled = styled.div`
  svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .pipeline-node { cursor: pointer; &:focus { outline: none; } }
  .node-visual { transition: transform 0.25s var(--ease-out); }
  .pipeline-node:hover .node-visual, &[data-input="keyboard"] .pipeline-node:focus .node-visual { transform: translateY(-5px); }
  .node-hit-area { fill: transparent; }
  .pipeline-node:hover .node-face, &[data-input="keyboard"] .pipeline-node:focus .node-face { stroke: var(--diagram-accent); }
  &[data-input="keyboard"] .pipeline-node:focus { outline: 2px solid var(--diagram-accent); outline-offset: 4px; }
  .node-depth { filter: drop-shadow(0 6px 8px var(--diagram-shadow)); fill: url(#pipeline-node-depth); stroke: rgba(var(--accent-rgb), 0.65); stroke-width: 1.5; }
  .node-face { fill: url(#pipeline-node-glass); stroke: rgba(var(--accent-rgb), 0.9); stroke-width: 1.8; }
  .node-sheen { fill: url(#pipeline-node-sheen); }
  .node-bevel { fill: none; stroke: url(#pipeline-node-bevel); stroke-width: 1; }
  .node-highlight { stroke: var(--diagram-accent); stroke-opacity: 0.85; stroke-width: 1.5; fill: none; }
  .pipeline-node image { filter: drop-shadow(0 3px 2px var(--diagram-shadow)); }
  text { fill: var(--diagram-label); font: 700 17px var(--font-sans); letter-spacing: 0.2px; }
  .connection-depth { stroke: var(--diagram-rail-shadow); stroke-width: 5; transform: translateY(3px); }
  .connection { stroke: var(--diagram-rail); stroke-width: 2.5; }
  .connection-flow { stroke: var(--diagram-accent); stroke-width: 2.5; stroke-linecap: round; stroke-dasharray: 3 22; animation: data-downstream 1.6s linear infinite; }
  .data-pulse { fill: var(--diagram-accent); }
  @keyframes data-downstream { to { stroke-dashoffset: -50; } }
  @media (prefers-reduced-motion: reduce) {
    .node-visual { transition: none; }
    .pipeline-node:hover .node-visual, &[data-input="keyboard"] .pipeline-node:focus .node-visual { transform: none; }
    .connection-flow { animation: none; }
    .data-pulse { display: none; }
  }
`;
