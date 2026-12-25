import { cloneElement, useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type ReactElement, type Ref } from "react";
import styled from "styled-components";
import { ArrowUpRightIcon, CloseIcon } from "./ui/Icons";
import ModalDialog, { DialogHeader } from "./ui/ModalDialog";
import HoverPopover from "./ui/HoverPopover";
import ExternalLink from "./ExternalLink";
import portrait from "../img/arjun_image.jpg";
import resumePreview from "../data/Mallikarjun_Resume_Preview.webp";
import { PROFILE } from "../data/profile";
import { publicAsset } from "../helper/publicAsset";
import useHeroPreviewRegion from "../hooks/useHeroPreviewRegion";
import useHoverPreview from "../hooks/useHoverPreview";

export type ProfileKind = "github" | "linkedin" | "x";
export interface ProfilePreviewDetails { kind: ProfileKind; handle: string; }
export type HeroPreviewDetails = ProfilePreviewDetails | { kind: "resume" };

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref && "current" in ref) (ref as { current: T | null }).current = value;
}

function Cover({ platform }: { platform: "x" | "linkedin" }) {
  return platform === "x"
    ? <svg className="profile-cover" viewBox="0 0 360 105" aria-hidden="true"><defs><linearGradient id="profile-sunset" x2="0" y2="1"><stop stopColor="#536c8e"/><stop offset=".58" stopColor="#d0bc9c"/><stop offset=".8" stopColor="#e8ad66"/><stop offset="1" stopColor="#5c6879"/></linearGradient></defs><path fill="url(#profile-sunset)" d="M0 0h360v105H0z"/><path fill="#15242d" d="M0 79l43-8 36 5 25 10 35 4-32 15H0zm360-13-61 4-52 12-56 8 53 15h116z"/><path stroke="#e4b878" opacity=".6" d="m125 91 91-3m-103 10 107-3m-89-58 140 4M33 24l116 12"/></svg>
    : <svg className="profile-cover" viewBox="0 0 360 105" aria-hidden="true"><path fill="#e7e4df" d="M0 0h360v105H0z"/><path fill="#faf9f6" d="m0 76 360-11v40H0z"/><path fill="#cecac2" d="m118 17 79 2 3 62-76 1z"/><path fill="#efeeeb" d="m120 15 77 2 2 61-75 1z"/><path fill="#c6c2bb" d="m105 84 108-3-11 6H94z"/><path stroke="#b69558" strokeWidth="3" fill="none" d="m317 80 13-72-27 3"/><path fill="#b69558" d="m303 7-17 24 31 5z"/><path fill="#f5f4ef" d="m58 58 23 1-4 24H61z"/><path stroke="#706856" strokeWidth="2" d="m64 61-4-26m10 26 3-32m2 33 10-24"/></svg>;
}

function ProfilePagePreview({ kind, handle, displayUrl, touch = false }: { kind: ProfileKind; handle: string; displayUrl: string; touch?: boolean }) {
  const avatar = <img className="preview-portrait" src={portrait} alt="" width="84" height="84" />;
  return <Preview className={`native-preview native-${kind}`} data-platform={kind}>
    {kind === "github" ? <><div className="github-bar"><img src={publicAsset("/images/3d/github-clear-3d.webp")} alt=""/> GitHub <span>Public profile</span></div><div className="github-body">{avatar}<h3>{PROFILE.name}</h3><div className="account-handle">{handle} <span>he/him</span></div><p>Building data systems <b>@NVIDIA</b> | Previously <b>@microsoft</b> &amp; <b>@uber</b></p><div className="github-overview">Overview <span>Repositories</span></div></div></>
      : kind === "linkedin" ? <><Cover platform="linkedin"/><div className="linkedin-body">{avatar}<span className="linkedin-brand" aria-hidden="true">in</span><h3>{PROFILE.name}</h3><p className="linkedin-headline">Data Engineer @NVIDIA | Previously @Microsoft &amp; @Uber | Data &amp; AI</p><div className="linkedin-location">Austin, Texas, United States</div><div className="linkedin-organizations"><span><img src={publicAsset("/images/3d/nvidia-brand-render.webp")} alt=""/> NVIDIA</span><span><img src={publicAsset("/images/3d/buffalo-brand-render.webp")} alt=""/> University at Buffalo</span></div><strong className="linkedin-connections">500+ connections</strong></div></>
      : <><Cover platform="x"/><div className="x-body">{avatar}<span className="x-brand" aria-hidden="true">X</span><h3>{PROFILE.name}</h3><div className="account-handle">{handle}</div><p>Building data systems <span className="x-mention">@NVIDIA</span> | Previously <span className="x-mention">@Microsoft</span> &amp; <span className="x-mention">@Uber</span></p><div className="x-meta">Science &amp; Technology, United States<br/>Joined August 2018</div></div></>}
    <footer><span>{displayUrl}</span><small>{touch ? "Use the link below to open" : "Click the icon to open"} my profile.</small></footer>
  </Preview>;
}

function ResumePagePreview() {
  return <ResumeCard>
    <div className="resume-preview-heading"><strong>Resume</strong><span>First page</span></div>
    <img className="resume-preview-sheet" src={resumePreview} alt="First page of the resume" width="540" height="764" decoding="async" />
    <footer>Open Resume to view the full document.</footer>
  </ResumeCard>;
}

export default function ProfileLinkPreview({ label, href, children, ...details }: HeroPreviewDetails & { label: string; href: string; children: ReactElement<ComponentPropsWithRef<"a">> }) {
  const [touchOpen, setTouchOpen] = useState(false);
  const { open, setOpen, canHover, clearTimers, cancelLeave, scheduleOpen, scheduleClose } = useHoverPreview({
    openDelay: 200,
    closeDelay: 200,
    disabled: touchOpen,
  });
  const titleId = useId();
  const tooltipId = useId();
  const pointerType = useRef("");
  const anchor = useRef<HTMLAnchorElement>(null);
  const region = useHeroPreviewRegion(open, anchor.current);
  const profile = details.kind === "resume" ? null : details;
  const destination = new URL(href, window.location.origin);
  const displayUrl = `${destination.hostname}${destination.pathname.replace(/\/$/, "")}`;
  const tooltipOpen = open && region !== null;

  const openImmediatelyOnFocus = () => {
    if (touchOpen || !canHover) return;
    clearTimers();
    setOpen(true);
  };

  const childRef = children.props.ref;
  const handleRef = (node: HTMLAnchorElement | null) => {
    anchor.current = node;
    assignRef(childRef, node);
  };

  return <>
    {cloneElement(children, {
      ref: handleRef,
      "aria-describedby": tooltipOpen ? tooltipId : children.props["aria-describedby"],
      "aria-haspopup": profile && !canHover ? "dialog" : children.props["aria-haspopup"],
      onPointerEnter: event => {
        children.props.onPointerEnter?.(event);
        if (event.pointerType !== "touch") scheduleOpen();
      },
      onPointerLeave: event => {
        children.props.onPointerLeave?.(event);
        if (event.pointerType !== "touch") scheduleClose();
      },
      onPointerDown: event => {
        children.props.onPointerDown?.(event);
        pointerType.current = event.pointerType;
      },
      onPointerCancel: event => {
        children.props.onPointerCancel?.(event);
        pointerType.current = "";
      },
      onFocus: event => {
        children.props.onFocus?.(event);
        if (event.currentTarget.matches(":focus-visible") || pointerType.current !== "mouse") {
          openImmediatelyOnFocus();
        }
      },
      onBlur: event => {
        children.props.onBlur?.(event);
        pointerType.current = "";
        clearTimers();
        setOpen(false);
      },
      onClick: event => {
        children.props.onClick?.(event);
        if (profile && (pointerType.current === "touch" || !canHover)) {
          event.preventDefault();
          clearTimers();
          setOpen(false);
          setTouchOpen(true);
        }
        pointerType.current = "";
      },
    })}
    <HoverPopover
      id={tooltipId}
      open={tooltipOpen}
      role="tooltip"
      region={region}
      placement="top-start"
      zIndex={10}
      onPointerEnter={cancelLeave}
      onPointerLeave={scheduleClose}
      onClose={() => { clearTimers(); setOpen(false); }}
    >
      <PopoverWrap>
        <FittedProfilePreview maxWidth={(region?.width ?? 370) - 16} maxHeight={(region?.height ?? 600) - 16}>
          {profile ? <ProfilePagePreview {...profile} displayUrl={displayUrl} /> : <ResumePagePreview />}
        </FittedProfilePreview>
      </PopoverWrap>
    </HoverPopover>
    {profile && (
      <ModalDialog open={touchOpen} onClose={() => setTouchOpen(false)} ariaLabelledBy={titleId} maxWidth="xs">
        <DialogHeader>
          <h2 id={titleId}>{label} preview</h2>
          <button type="button" className="close-btn" aria-label="Close preview" data-autofocus onClick={() => setTouchOpen(false)}>
            <CloseIcon />
          </button>
        </DialogHeader>
        <TouchDialogBody data-modal-content="">
          <ProfilePagePreview {...profile} displayUrl={displayUrl} touch />
          <ExternalLink className="open-profile" href={href}>
            Open {label}
            <ArrowUpRightIcon width="16" height="16" />
          </ExternalLink>
        </TouchDialogBody>
      </ModalDialog>
    )}
  </>;
}

function FittedProfilePreview({ maxWidth, maxHeight, children }: { maxWidth: number; maxHeight: number; children: ReactElement }) {
  const content = useRef<HTMLDivElement>(null), [size, setSize] = useState({ width: 354, height: 550 });
  useLayoutEffect(() => {
    const el = content.current;
    if (!el) return;
    const measure = () => setSize(c => c.width === el.offsetWidth && c.height === el.offsetHeight ? c : { width: el.offsetWidth, height: el.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const scale = Math.min(1, maxWidth / Math.max(1, size.width), maxHeight / Math.max(1, size.height));
  return <div className="profile-preview-bounds" style={{ position: "relative", width: size.width * scale, height: size.height * scale }}>
    <div ref={content} style={{ position: "absolute", top: 0, left: 0, width: "max-content", transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
  </div>;
}

const PopoverWrap = styled.div`padding: 8px;`;

const Preview = styled.div`
  width: min(354px, calc(100vw - 48px)); box-sizing: border-box; position: relative;
  font-family: var(--font-sans); font-weight: 400; font-size: 12px; line-height: 1.45;
  color: var(--preview-gh-ink); background-color: var(--preview-gh-bg);
  border: 1px solid var(--preview-gh-border); border-radius: var(--radius-lg);
  box-shadow: var(--shadow-panel); overflow: hidden;
  h3 { font-family: var(--font-sans); font-size: 20px; line-height: 1.2; font-weight: 700; margin: 10px 0 4px; color: inherit; }
  p { margin: 12px 0; font-size: 12px; line-height: 1.5; color: inherit; }
  .preview-portrait { object-fit: cover; border-radius: 50%; background-color: var(--surface-thumb); border: 4px solid var(--preview-gh-bg); }
  .profile-cover { width: 100%; height: 105px; display: block; }
  .account-handle { font-size: 14px; color: var(--preview-gh-muted); }
  footer {
    margin: 0 16px; padding: 12px 0; border-top: 1px solid var(--preview-gh-border);
    font-size: 11px; overflow-wrap: anywhere; color: var(--preview-gh-muted);
    span { color: var(--preview-gh-link); }
    small { display: block; margin-top: 4px; font-size: 11px; }
  }
  .github-bar {
    display: flex; align-items: center; gap: 8px; background-color: var(--preview-gh-bar);
    padding: 8px 16px; border-bottom: 1px solid var(--preview-gh-border); font-weight: 700;
    img { width: 22px; height: 22px; object-fit: contain; }
    span { margin-left: auto; color: var(--preview-gh-muted); font-size: 11px; font-weight: 400; }
  }
  .github-body {
    padding: 16px 20px 0;
    .preview-portrait { width: 148px; height: 148px; display: block; margin: 0 auto 16px; border: 1px solid var(--preview-gh-border); }
    .account-handle span { font-size: 12px; color: inherit; }
  }
  .github-overview { padding: 10px 0; border-bottom: 2px solid var(--preview-gh-accent); span { margin-left: 16px; color: var(--preview-gh-muted); } }
  &.native-linkedin {
    background-color: var(--preview-li-bg); color: var(--preview-li-ink); border-color: var(--preview-li-border);
    footer { color: var(--preview-li-muted); border-color: var(--preview-li-border); span { color: var(--preview-li-accent); } }
  }
  .linkedin-body, .x-body { padding: 0 16px 16px; position: relative; .preview-portrait { margin-top: -40px; position: relative; } }
  .linkedin-body .preview-portrait { border-color: var(--preview-li-bg); }
  .linkedin-brand { position: absolute; right: 20px; top: 16px; font-size: 18px; background-color: var(--preview-li-accent); color: var(--preview-li-bg); font-weight: 700; padding: 0 4px; border-radius: 4px; }
  .linkedin-headline { margin: 6px 0 !important; }
  .linkedin-location { color: var(--preview-li-muted); font-size: 11px; }
  .linkedin-organizations { display: flex; gap: 12px; flex-wrap: wrap; margin: 12px 0; font-size: 11px; font-weight: 700; span { color: var(--preview-li-ink); display: flex; align-items: center; gap: 6px; } img { width: 24px; height: 24px; object-fit: contain; } }
  .linkedin-connections { color: var(--preview-li-accent); font-size: 12px; }
  &.native-x { background-color: var(--preview-x-bg); border-color: var(--preview-x-border); color: var(--preview-x-ink); footer { border-color: var(--preview-x-border); color: var(--preview-x-muted); } }
  .x-body .preview-portrait { border-color: var(--preview-x-bg); }
  .x-brand { position: absolute; right: 20px; top: 16px; font-size: 22px; font-weight: 700; color: var(--preview-x-ink); }
  .x-mention { color: var(--preview-x-accent); }
  .x-meta { color: var(--preview-x-muted); font-size: 11px; line-height: 1.7; }
`;

const ResumeCard = styled(Preview)`
  width: min(272px, calc(100vw - 48px)); padding: 12px;
  color: var(--ink-primary); background-color: var(--surface-raised); border-color: var(--border-subtle);
  .resume-preview-heading {
    display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 0 2px 8px;
    strong { font-size: 15px; }
    span { color: var(--ink-secondary); }
  }
  .resume-preview-sheet { display: block; width: 100%; height: auto; background-color: var(--surface-thumb); border: 1px solid var(--border-subtle); border-radius: 4px; }
  footer { margin: 0; padding: 8px 2px 0; border: 0; color: var(--ink-secondary); }
`;

const TouchDialogBody = styled.div`
  padding: 12px 16px 20px; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;
  .native-preview { width: 100%; box-shadow: none; }
  .open-profile {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    width: 100%; min-height: 44px; margin-top: 16px; padding: 12px 16px; text-align: center;
    border-radius: var(--radius-md); background-color: var(--accent); color: var(--ink-on-accent); font-weight: 700;
  }
`;
