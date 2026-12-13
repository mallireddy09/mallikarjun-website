import { cloneElement, useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type ReactElement } from "react";
import { Dialog, DialogContent, DialogTitle, IconButton, Tooltip, useMediaQuery, type TooltipProps } from "@mui/material";
import { useForkRef } from "@mui/material/utils";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ExternalLink from "./ExternalLink";
import styled from "styled-components";
import portrait from "../img/arjun_image.jpg";
import resumePreview from "../data/Mallikarjun_Resume_Preview.webp";
import { PROFILE } from "../data/profile";
import { publicAsset } from "../helper/publicAsset";
import { HOVER_PREVIEW_QUERY } from "../styles/media";
import useHeroPreviewRegion from "../hooks/useHeroPreviewRegion";

export type ProfileKind = "github" | "linkedin" | "x";
export interface ProfilePreviewDetails { kind: ProfileKind; handle: string; }
export type HeroPreviewDetails = ProfilePreviewDetails | { kind: "resume" };

function Cover({ platform }: { platform: "x" | "linkedin" }) {
  return platform === "x" ? <svg className="profile-cover" viewBox="0 0 360 105" aria-hidden="true"><defs><linearGradient id="profile-sunset" x2="0" y2="1"><stop stopColor="#536c8e"/><stop offset=".58" stopColor="#d0bc9c"/><stop offset=".8" stopColor="#e8ad66"/><stop offset="1" stopColor="#5c6879"/></linearGradient></defs><path fill="url(#profile-sunset)" d="M0 0h360v105H0z"/><path fill="#15242d" d="M0 79l43-8 36 5 25 10 35 4-32 15H0zm360-13-61 4-52 12-56 8 53 15h116z"/><path stroke="#e4b878" opacity=".6" d="m125 91 91-3m-103 10 107-3m-89-58 140 4M33 24l116 12"/></svg>
    : <svg className="profile-cover" viewBox="0 0 360 105" aria-hidden="true"><path fill="#e7e4df" d="M0 0h360v105H0z"/><path fill="#faf9f6" d="m0 76 360-11v40H0z"/><path fill="#cecac2" d="m118 17 79 2 3 62-76 1z"/><path fill="#efeeeb" d="m120 15 77 2 2 61-75 1z"/><path fill="#c6c2bb" d="m105 84 108-3-11 6H94z"/><path stroke="#b69558" strokeWidth="3" fill="none" d="m317 80 13-72-27 3"/><path fill="#b69558" d="m303 7-17 24 31 5z"/><path fill="#f5f4ef" d="m58 58 23 1-4 24H61z"/><path stroke="#706856" strokeWidth="2" d="m64 61-4-26m10 26 3-32m2 33 10-24"/></svg>;
}

function ProfilePagePreview({ kind, handle, displayUrl, touch = false }: { kind: ProfileKind; handle: string; displayUrl: string; touch?: boolean }) {
  const avatar = <img className="preview-portrait" src={portrait} alt="" width="84" height="84" />;
  return <Preview className={`native-preview native-${kind}`} data-platform={kind}>
    {kind === "github" ? <><div className="github-bar"><img src={publicAsset("/images/3d/github-clear-3d.webp")} alt=""/> GitHub <span>Public profile</span></div><div className="github-body">{avatar}<h3>{PROFILE.name}</h3><div className="account-handle">{handle} <span>· he/him</span></div><p>Building data systems <b>@NVIDIA</b> | Previously <b>@microsoft</b> &amp; <b>@uber</b></p><div className="github-overview">▣ &nbsp; Overview <span>Repositories</span></div></div></>
      : kind === "linkedin" ? <><Cover platform="linkedin"/><div className="linkedin-body">{avatar}<span className="linkedin-brand" aria-hidden="true">in</span><h3>{PROFILE.name}</h3><p className="linkedin-headline">Data Engineer @NVIDIA | Previously @Microsoft &amp; @Uber | Data &amp; AI</p><div className="linkedin-location">Austin, Texas, United States</div><div className="linkedin-organizations"><span><img src={publicAsset("/images/3d/nvidia-brand-render.webp")} alt=""/> NVIDIA</span><span><img src={publicAsset("/images/3d/buffalo-brand-render.webp")} alt=""/> University at Buffalo</span></div><strong className="linkedin-connections">500+ connections</strong></div></>
      : <><Cover platform="x"/><div className="x-body">{avatar}<span className="x-brand" aria-hidden="true">𝕏</span><h3>{PROFILE.name}</h3><div className="account-handle">{handle}</div><p>Building data systems <span className="x-mention">@NVIDIA</span> | Previously <span className="x-mention">@Microsoft</span> &amp; <span className="x-mention">@Uber</span></p><div className="x-meta">Science &amp; Technology · United States<br/>Joined August 2018</div></div></>}
    <footer>{displayUrl}<span aria-hidden="true"> ↗</span><small>{touch ? "Use the link below to open" : "Click the icon to open"} my profile.</small></footer>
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
  const [open, setOpen] = useState(false), [touchOpen, setTouchOpen] = useState(false);
  const canHover = useMediaQuery(HOVER_PREVIEW_QUERY);
  const titleId = useId(), pointerType = useRef(""), anchor = useRef<HTMLAnchorElement>(null);
  const handleRef = useForkRef(children.props.ref, anchor), region = useHeroPreviewRegion(open, anchor.current);
  const profile = details.kind === "resume" ? null : details;
  const destination = new URL(href, window.location.origin), displayUrl = `${destination.hostname}${destination.pathname.replace(/\/$/, "")}`;
  return <><PreviewTooltip open={open && region !== null} onOpen={() => { if (!touchOpen && canHover) setOpen(true); }}
    onClose={event => { setOpen(false); if (event.type === "keydown") event.stopPropagation(); }} describeChild disableTouchListener enterDelay={200} leaveDelay={200} placement="top-start"
    slotProps={{ transition: { timeout: { enter: 120, exit: 0 } }, popper: { anchorEl: region ? { getBoundingClientRect: () => new DOMRect(region.left, region.top + region.height, region.width, 0) } : undefined, popperOptions: { strategy: "fixed" }, modifiers: [{ name: "flip", enabled: false }, { name: "preventOverflow", options: { altAxis: true, tether: false, padding: 16 } }] } }}
    title={<FittedProfilePreview maxWidth={(region?.width ?? 370) - 16} maxHeight={(region?.height ?? 600) - 16}>
      {profile ? <ProfilePagePreview {...profile} displayUrl={displayUrl} /> : <ResumePagePreview />}
    </FittedProfilePreview>}>
    {cloneElement(children, {
      ref: handleRef,
      onBlur: event => {
        children.props.onBlur?.(event);
        // An offscreen tooltip is already hidden, so MUI won't send a delayed close.
        if (!region) setOpen(false);
      },
      ...(profile && {
        onPointerDown: (e: React.PointerEvent) => { pointerType.current = e.pointerType; },
        onClick: (e: React.MouseEvent) => { if (pointerType.current === "touch" || !canHover) { e.preventDefault(); setOpen(false); setTouchOpen(true); } pointerType.current = ""; },
        "aria-haspopup": canHover ? undefined : "dialog",
      }),
    })}
  </PreviewTooltip>
  {profile && <TouchPreview open={touchOpen} onClose={() => setTouchOpen(false)} aria-labelledby={titleId} maxWidth="xs" fullWidth>
    <DialogTitle id={titleId}>{label} preview<IconButton aria-label="Close preview" onClick={() => setTouchOpen(false)} autoFocus><CloseRoundedIcon /></IconButton></DialogTitle>
    <DialogContent><ProfilePagePreview {...profile} displayUrl={displayUrl} touch /><ExternalLink className="open-profile" href={href}>Open {label} ↗</ExternalLink></DialogContent>
  </TouchPreview>}</>;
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

const Preview = styled.div`
  width: min(354px, calc(100vw - 48px)); box-sizing: border-box; position: relative; font-family: Arial, sans-serif; font-weight: 400; font-size: 12px; line-height: 1.45;
  color: #e6edf3; background: #0d1117; border: 1px solid #404a57; border-radius: 15px; box-shadow: 3px 4px 0 #252e3c, 6px 8px 0 #111926, 12px 22px 40px #0007, inset 0 1px 0 #ffffff38;
  transform: perspective(1000px) rotateX(2deg) rotateY(-3deg); transform-origin: center bottom; overflow: hidden;
  &::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; box-shadow: inset 1px 1px 0 #ffffff35; }
  h3 { font-family: Arial, sans-serif; font-size: 21px; line-height: 1.2; font-weight: 700; margin: 10px 0 3px; color: inherit; }
  p { margin: 12px 0; font-size: 12px; line-height: 1.5; color: inherit; }
  .preview-portrait { object-fit: cover; border-radius: 50%; background: white; border: 4px solid #0d1117; box-shadow: 2px 4px 9px #0004, inset 0 0 0 1px #fff5; }
  .profile-cover { width: 100%; height: 105px; display: block; } .account-handle { font-size: 14px; color: #9198a1; }
  footer { margin: 0 18px; padding: 11px 0 13px; border-top: 1px solid #ffffff25; font-size: 10px; overflow-wrap: anywhere; color: #9caec1; span { color: #4499ed; } small { display: block; margin-top: 4px; font-size: 9px; } }
  .github-bar { display: flex; align-items: center; gap: 7px; background: #010409; padding: 9px 16px; border-bottom: 1px solid #30363d; font-weight: bold; img { width: 23px; height: 23px; object-fit: contain; } span { margin-left: auto; color: #9198a1; font-size: 10px; font-weight: normal; } }
  .github-body { padding: 18px 22px 0; .preview-portrait { width: 148px; height: 148px; display: block; margin: 0 auto 16px; border: 1px solid #6e7681; } .account-handle span { font-size: 12px; color: inherit; } }
  .github-overview { padding: 10px 0; border-bottom: 2px solid #f78166; span { margin-left: 18px; color: #9198a1; } }
  &.native-linkedin { background: #fff; color: #191919; border-color: #d4d1cb; box-shadow: 3px 4px 0 #dedbd5, 6px 8px 0 #a8adb4, 12px 22px 40px #0006; footer { color: #666; border-color: #ddd; } }
  .linkedin-body, .x-body { padding: 0 18px 15px; position: relative; .preview-portrait { margin-top: -40px; position: relative; } }
  .linkedin-body .preview-portrait { border-color: #fff; } .linkedin-brand { position: absolute; right: 20px; top: 15px; font-size: 20px; background: #0a66c2; color: white; font-weight: bold; padding: 0 3px; border-radius: 2px; }
  .linkedin-headline { margin: 6px 0 !important; } .linkedin-location { color: #666; font-size: 11px; }
  .linkedin-organizations { display: flex; gap: 12px; flex-wrap: wrap; margin: 14px 0; font-size: 10px; font-weight: bold; span { color: #191919; display: flex; align-items: center; gap: 5px; } img { width: 24px; height: 24px; object-fit: contain; } }
  .linkedin-connections { color: #0a66c2; font-size: 12px; }
  &.native-x { background: #000; border-color: #38444d; color: #e7e9ea; } .x-body .preview-portrait { border-color: #000; } .x-brand { position: absolute; right: 20px; top: 16px; font-size: 27px; color: #e7e9ea; } .x-mention { color: #1d9bf0; } .x-meta { color: #71767b; font-size: 11px; line-height: 1.8; }
  @media (prefers-reduced-motion: reduce) { transform: none; }
`;
const ResumeCard = styled(Preview)`
  width: min(270px, calc(100vw - 48px)); padding: 10px;
  color: var(--white-color); background: var(--background-dark-grey); border-color: var(--border-color);
  .resume-preview-heading {
    display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 0 2px 8px;
    strong { font-size: 15px; }
    span { color: var(--font-light-color); }
  }
  .resume-preview-sheet { display: block; width: 100%; height: auto; background: white; border: 1px solid var(--border-color); border-radius: 3px; }
  footer { margin: 0; padding: 8px 2px 0; border: 0; color: var(--font-light-color); }
`;
const PreviewTooltip = styled(({ className, ...props }: TooltipProps) => <Tooltip {...props} classes={{ popper: className }} />)`
  z-index: 10; && .MuiTooltip-tooltip { max-width: none; margin: 0; padding: 8px; border: none; border-radius: 0; background: transparent; box-shadow: none; }
`;
const TouchPreview = styled(Dialog)`
  .MuiDialog-paper { margin: 16px; width: calc(100% - 32px); max-height: calc(100dvh - 32px); background: var(--background-dark-color); color: var(--white-color); border-radius: 20px; }
  .MuiDialogTitle-root { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; }
  .MuiIconButton-root { color: inherit; min-width: 44px; min-height: 44px; } .MuiDialogContent-root { padding: 8px 16px 20px; overscroll-behavior: contain; }
  .native-preview { width: 100%; box-shadow: none; } .open-profile { display: block; margin-top: 18px; padding: 12px; text-align: center; border-radius: 10px; background: var(--primary-color); color: var(--background-dark-color); font-weight: 700; }
`;
