import { useEffect } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ResumePdfViewer from "../Components/ResumePdfViewer";
import { PROFILE } from "../data/profile";
import { RESUME_FILE_NAME, resumePdf } from "../data/resume";
import { lightLiquidGlass } from "../styles/shared";

export default function ResumePage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `Resume | ${PROFILE.name}`;
    window.scrollTo(0, 0);
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <ResumeSiteStyled>
      <header className="resume-topbar">
        <div className="topbar-left">
          <Link to="/" className="back-link" aria-label="Back to portfolio">
            <ArrowBackRoundedIcon aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>
          <h1 className="document-badge">Resume</h1>
        </div>
        <div className="topbar-right">
          <a
            href={resumePdf}
            download={RESUME_FILE_NAME}
            className="download-resume-btn"
            aria-label="Download Resume"
          >
            <FileDownloadOutlinedIcon aria-hidden="true" />
            <span>Download Resume</span>
          </a>
        </div>
      </header>

      <ResumePdfViewer url={resumePdf} />
    </ResumeSiteStyled>
  );
}

const ResumeSiteStyled = styled.div`
  min-height: 100vh; min-height: 100dvh; width: 100%; padding: 0 0 3rem; box-sizing: border-box;
  .resume-topbar {
    position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px;
    padding: 14px clamp(16px, 4vw, 48px); background: rgba(13, 17, 23, 0.88); backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--border-color);
    .light-theme & { background: rgba(248, 250, 253, 0.92); }
  }
  .topbar-left, .topbar-right { display: flex; align-items: center; gap: 14px; }
  .resume-topbar a span { color: inherit; }
  .back-link {
    display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 50px;
    border: 1px solid var(--border-color); color: var(--white-color); font-size: 0.9rem; font-weight: 600;
    transition: border-color .2s, color .2s, transform .2s;
    svg { font-size: 1.1rem; }
    &:hover { border-color: var(--primary-color); color: var(--primary-color); transform: translateX(-2px); }
  }
  .document-badge { color: var(--white-color); font-size: 1rem; }
  .download-resume-btn {
    ${lightLiquidGlass}
    display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: 50px;
    background-color: #9bcfff; color: #112c50; font-size: 0.92rem; font-weight: 700;
    transition: border-color .2s, transform .2s;
    svg { font-size: 1.2rem; }
    &:hover { border-color: #fff; transform: translateY(-2px); }
  }
  .back-link, .download-resume-btn { min-height: 44px; white-space: nowrap; }
  @media (max-width: 520px) {
    .resume-topbar { gap: 8px; }
    .back-link, .download-resume-btn { padding-inline: 10px; }
    .back-link span, .document-badge { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  }
  @media (prefers-reduced-motion: reduce) {
    .back-link, .download-resume-btn { transition: none; }
    .back-link:hover, .download-resume-btn:hover { transform: none; }
  }
  @media print {
    padding: 0;
    .resume-topbar { display: none; }
  }
`;
