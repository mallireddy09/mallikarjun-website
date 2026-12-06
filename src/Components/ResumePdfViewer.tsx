import { useEffect, useRef, useState } from "react";
import type { PDFDocumentLoadingTask, PDFPageProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import styled from "styled-components";

const publishedPortfolio = new URL("https://mallireddy09.github.io/mallireddy09/");

function addPageLinks(
  figure: HTMLElement,
  viewport: ReturnType<PDFPageProxy["getViewport"]>,
  annotations: { subtype?: string; url?: string; rect?: number[] }[],
) {
  for (const { subtype, url, rect } of annotations) {
    if (subtype !== "Link" || !url || !Array.isArray(rect) || rect.length !== 4 || !rect.every(Number.isFinite)) continue;
    if (!URL.canParse(url)) continue;
    const destination = new URL(url);
    if (!["https:", "http:", "mailto:"].includes(destination.protocol)) continue;

    const [x1, y1] = viewport.convertToViewportPoint(rect[0], rect[1]);
    const [x2, y2] = viewport.convertToViewportPoint(rect[2], rect[3]);
    if (x1 === x2 || y1 === y2) continue;
    const isPortfolio = destination.origin === publishedPortfolio.origin &&
      `${destination.pathname.replace(/\/$/, "")}/` === publishedPortfolio.pathname;
    const isEmail = destination.protocol === "mailto:";
    const link = document.createElement("a");
    link.className = "resume-pdf-link";
    link.href = isPortfolio ? `${import.meta.env.BASE_URL}${destination.search}${destination.hash}` : destination.href;
    link.setAttribute("aria-label", isPortfolio ? "Portfolio" : isEmail ? "Email" :
      destination.hostname.replace(/^www\./, "") === "linkedin.com" ? "LinkedIn" : destination.hostname);
    if (!isPortfolio && !isEmail) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    Object.assign(link.style, {
      left: `${100 * Math.min(x1, x2) / viewport.width}%`,
      top: `${100 * Math.min(y1, y2) / viewport.height}%`,
      width: `${100 * Math.abs(x1 - x2) / viewport.width}%`,
      height: `${100 * Math.abs(y1 - y2) / viewport.height}%`,
    });
    figure.append(link);
  }
}

async function renderPage(page: PDFPageProxy) {
  const figure = document.createElement("figure");
  figure.setAttribute("aria-label", `Resume page ${page.pageNumber}`);
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");

  // Render once at a readable resolution; CSS scales the sheet to the viewport.
  const original = page.getViewport({ scale: 1 });
  const targetWidth = 860 * Math.min(window.devicePixelRatio || 1, 2);
  const viewport = page.getViewport({ scale: targetWidth / original.width });
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvas, viewport }).promise;

  const [{ items }, annotations] = await Promise.all([
    page.getTextContent(),
    page.getAnnotations({ intent: "display" }),
  ]);
  const text = document.createElement("p");
  text.className = "resume-page-text";
  text.textContent = items.map(item => "str" in item ? item.str : "").join(" ");
  figure.append(canvas, text);
  addPageLinks(figure, viewport, annotations);
  return figure;
}

export default function ResumePdfViewer({ url }: { url: string }) {
  const pages = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const container = pages.current;
    if (!container) return;
    let cancelled = false;
    let task: PDFDocumentLoadingTask | undefined;
    setStatus("loading");

    async function load() {
      const pdfjs = await import("pdfjs-dist");
      if (cancelled || !container) return;
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      task = pdfjs.getDocument({ url, useWasm: false });
      const pdf = await task.promise;
      for (let number = 1; !cancelled && number <= pdf.numPages; number++) {
        const page = await pdf.getPage(number);
        if (cancelled) return;
        const figure = await renderPage(page);
        if (!cancelled) container.append(figure);
      }
      if (!cancelled) setStatus("ready");
    }

    void load().catch(() => { if (!cancelled) setStatus("error"); });
    return () => {
      cancelled = true;
      container.replaceChildren();
      void task?.destroy().catch(() => {});
    };
  }, [url]);

  return <DocumentStyled aria-label="Resume document">
    {status === "loading" && <p role="status">Loading resume…</p>}
    {status === "error" && <p role="alert">The preview could not load every page. Use Download Resume for the complete PDF.</p>}
    <div ref={pages} className="resume-pages" aria-busy={status === "loading"} />
  </DocumentStyled>;
}

const DocumentStyled = styled.section`
  width: min(calc(100% - 1.5rem), 860px);
  margin: clamp(16px, 4vw, 36px) auto 0;
  > p { padding: 12px; text-align: center; }
  .resume-pages { display: grid; gap: 16px; }
  figure { position: relative; min-width: 0; background: white; box-shadow: 0 8px 28px #0005; }
  canvas { display: block; width: 100%; height: auto; }
  .resume-page-text {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
  .resume-pdf-link {
    position: absolute;
    &:hover { background: rgba(var(--primary-color-rgb), .14); }
  }
  @media print {
    width: 100%; margin: 0;
    .resume-pages { display: block; }
    figure { box-shadow: none; break-inside: avoid; }
    figure + figure { break-before: page; }
  }
`;
