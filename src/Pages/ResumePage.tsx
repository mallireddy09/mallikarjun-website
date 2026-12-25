import { useEffect } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { ArrowBackIcon, DownloadIcon } from "../Components/ui/Icons";
import ResumePdfViewer from "../Components/ResumePdfViewer";
import resumePdf from "../data/Mallikarjun_Resume.pdf?url&no-inline";

export default function ResumePage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Resume | Mallikarjun Reddy";
    window.scrollTo(0, 0);
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <ResumeSiteStyled>
      <header className="resume-topbar">
        <div className="topbar-left">
          <Link to="/" className="back-link" aria-label="Back to portfolio">
            <ArrowBackIcon width="18" height="18" />
            <span>Back to Portfolio</span>
          </Link>
          <h1 className="document-badge">Resume</h1>
        </div>
        <div className="topbar-right">
          <a
            href={resumePdf}
            download="Mallikarjun_Resume_1.pdf"
            className="download-resume-btn"
            aria-label="Download Resume"
          >
            <DownloadIcon width="18" height="18" />
            <span>Download Resume</span>
          </a>
        </div>
      </header>

      <ResumePdfViewer url={resumePdf} />
    </ResumeSiteStyled>
  );
}

const ResumeSiteStyled = styled.div`
  min-height: 100dvh; width: 100%; padding: 0 0 48px; box-sizing: border-box;
  .resume-topbar {
    position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px;
    padding: 12px clamp(16px, 4vw, 48px); background-color: var(--surface-topbar); backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border-subtle);
  }
  .topbar-left, .topbar-right { display: flex; align-items: center; gap: 12px; }
  .resume-topbar a span { color: inherit; overflow-wrap: break-word; }
  .back-link {
    display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle); background-color: var(--surface-raised); color: var(--ink-primary);
    font-size: 0.9rem; font-weight: 600;
    transition: border-color 0.2s var(--ease-out), color 0.2s var(--ease-out), background-color 0.2s var(--ease-out);
    &:hover { border-color: var(--accent-border); background-color: var(--accent-soft); color: var(--accent-ink); }
  }
  .document-badge { color: var(--ink-primary); font-size: 1rem; font-weight: 600; }
  .download-resume-btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: var(--radius-md);
    border: 1px solid var(--accent-border); background-color: var(--accent); color: var(--ink-on-accent);
    font-size: 0.92rem; font-weight: 700;
    transition: background-color 0.2s var(--ease-out), transform 0.15s var(--ease-out);
    &:hover { background-color: var(--accent-hover); }
    &:active { transform: scale(0.98); }
  }
  .back-link, .download-resume-btn { min-width: 44px; min-height: 44px; }
  @media (max-width: 520px) {
    .resume-topbar { gap: 8px; }
    .back-link, .download-resume-btn { padding-inline: 12px; }
    .back-link span, .document-badge { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  }
  @media (prefers-reduced-motion: reduce) {
    .back-link, .download-resume-btn { transition: none; &:active { transform: none; } }
  }
  @media print {
    padding: 0;
    .resume-topbar { display: none; }
  }
`;
