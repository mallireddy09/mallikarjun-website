import { useRef, useState, type KeyboardEvent } from "react";
import Title from "./Title";
import { ArrowRightIcon, ArrowUpRightIcon, CloseIcon, SkillSymbolIcon } from "./ui/Icons";
import SkillSphere from "./SkillSphere";
import StageTypedText from "./StageTypedText";
import PipelineArtwork from "./PipelineArtwork";
import { skillMatrix } from "../data/skills";
import { publicAsset } from "../helper/publicAsset";
import type { SkillSection } from "../types/portfolio";
import ExternalLink from "./ExternalLink";
import SkillsStyled from "../styles/skills";

const STAGES = [
  {
    name: "Ingest", artwork: "ingest",
    title: "Start with the right signal",
    text: "Bring application events, database changes, and messages into a dependable ingestion layer.",
  },
  {
    name: "Process", artwork: "process",
    title: "Turn data into something useful",
    text: "Transform raw events into trusted datasets with scalable processing and dependable orchestration.",
  },
  {
    name: "Store", artwork: "database",
    title: "Give every dataset a home",
    text: "Design warehouses, lakehouses, and search systems around how people need to use their data.",
  },
  {
    name: "Observe", artwork: "observe",
    title: "Know how your platform performs",
    text: "Make reliability visible with monitoring, data quality checks, and dashboards that help teams act.",
  },
] as const;

function PipelineWorkflow() {
  const [{ active, selections }, setSelection] = useState({ active: 0, selections: 0 });
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const expanded = selections > 0;
  const last = STAGES.length - 1;
  const selectStage = (index: number) => {
    setSelection(previous => ({ active: index, selections: previous.selections + 1 }));
  };
  const handleKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = index === last ? 0 : index + 1; break;
      case "ArrowLeft": next = index === 0 ? last : index - 1; break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }
    event.preventDefault();
    selectStage(next);
    tabs.current[next]?.focus();
  };
  return (
    <div className="pipeline">
      <h3>The pipeline workflow</h3>
      <div className="stage-tabs" role="tablist" aria-label="Data platform stages">
        {STAGES.map((item, index) => {
          const selected = active === index;
          const clicked = selected && expanded;
          return <button key={item.name} type="button" className={clicked ? "stage-clicked" : undefined}
            ref={el => { tabs.current[index] = el; }} role="tab" id={`stage-${index}`}
            aria-selected={clicked} aria-controls="stage-panel" tabIndex={selected ? 0 : -1}
            onClick={() => selectStage(index)} onKeyDown={event => handleKey(event, index)}>
            <span key={clicked ? selections : 0} className="stage-sheen" aria-hidden="true" />
            <svg className="stage-image" viewBox="0 0 100 100" width="44" height="44" aria-hidden="true"><PipelineArtwork kind={item.artwork} /></svg>
            <span className="stage-name">{item.name}</span>
            <span className={`stage-arrow${clicked ? " is-moving" : ""}`} aria-hidden="true">
              {index === last ? <ArrowUpRightIcon width="18" height="18" /> : <ArrowRightIcon width="18" height="18" />}
            </span>
          </button>;
        })}
      </div>
      <div className="pipeline-flow" aria-hidden="true">
        <div className="flow-track"><span className="flow-packet" /></div>
        {STAGES.map((item, index) => <span key={item.name} className={`flow-node${active === index ? " is-active" : ""}`} />)}
      </div>
      <StagePanel key={active} active={active} expanded={expanded} onClose={() => {
        setSelection({ active, selections: 0 });
        tabs.current[active]?.focus();
      }} />
    </div>
  );
}

function StagePanel({ active, expanded, onClose }: { active: number; expanded: boolean; onClose: () => void }) {
  const stage = STAGES[active];
  return <div id="stage-panel" role="tabpanel" aria-labelledby={`stage-${active}`}
    hidden={!expanded} className="stage-content" tabIndex={0}>
    <h4><StageTypedText text={stage.title} animate={expanded} duration={550} /></h4>
    <p><StageTypedText text={stage.text} animate={expanded} /></p>
    {expanded && <button type="button" aria-label="Close stage details" onClick={onClose}><CloseIcon /></button>}
  </div>;
}

function SkillGroup({ group }: { group: SkillSection }) {
  return <section className="skill-category">
    <h4><SkillSymbolIcon name={group.symbol} />{group.heading}</h4>
    <div className="skill-links">
      {group.items.map(({ label, url, logo, symbol }) => (
        <ExternalLink key={url} href={url}>
          {logo && <img src={publicAsset(`images/skills/${logo}`)} loading="lazy" decoding="async"
            alt="" width="16" height="16" onError={event => { event.currentTarget.hidden = true; }} />}
          {symbol && <SkillSymbolIcon name={symbol} />}
          <span>{label}</span>
        </ExternalLink>
      ))}
    </div>
  </section>;
}

export default function Skills() {
  return <SkillsStyled>
    <header className="skills-heading-row">
      <div className="skills-title">
        <Title title="Skills" />
        <SkillSphere />
      </div>
      <p>How I think about and orchestrate modern data platforms</p>
    </header>
    <PipelineWorkflow />
    <div className="skill-groups">
      <h3>Categorized skill matrix</h3>
      <div className="skill-matrix">
        {skillMatrix.map(group => <SkillGroup key={group.heading} group={group} />)}
      </div>
    </div>
  </SkillsStyled>;
}
