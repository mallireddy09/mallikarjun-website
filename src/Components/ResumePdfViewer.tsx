import { useEffect, useRef, useState } from "react";
import type { PDFDocumentLoadingTask, PDFPageProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import styled from "styled-components";

const publishedPortfolio = new URL("https://mallireddy09.github.io/mallireddy09/");
const maxSheetWidth = 860;
const resizeDelayMs = 180;
const upgradeRatio = 1.2;

function backingWidth(sheet: HTMLElement) {
  const cssWidth = Math.min(sheet.getBoundingClientRect().width, maxSheetWidth);
  return Math.max(1, Math.ceil(cssWidth * Math.min(window.devicePixelRatio || 1, 2)));
}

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
    if (![x1, y1, x2, y2].every(Number.isFinite)) continue;
    const left = Math.max(0, Math.min(x1, x2));
    const top = Math.max(0, Math.min(y1, y2));
    const right = Math.min(viewport.width, Math.max(x1, x2));
    const bottom = Math.min(viewport.height, Math.max(y1, y2));
    if (!(right > left && bottom > top)) continue;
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
      left: `${100 * left / viewport.width}%`,
      top: `${100 * top / viewport.height}%`,
      width: `${100 * (right - left) / viewport.width}%`,
      height: `${100 * (bottom - top) / viewport.height}%`,
    });
    figure.append(link);
  }
}

async function renderCanvas(page: PDFPageProxy, viewport: ReturnType<PDFPageProxy["getViewport"]>, width: number) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = width;
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvas, viewport }).promise;
  return canvas;
}

async function createPageFigure(page: PDFPageProxy, viewport: ReturnType<PDFPageProxy["getViewport"]>, canvas: HTMLCanvasElement) {
  const [{ items }, annotations] = await Promise.all([
    page.getTextContent(),
    page.getAnnotations({ intent: "display" }),
  ]);
  const figure = document.createElement("figure");
  figure.setAttribute("aria-label", `Resume page ${page.pageNumber}`);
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
    let running = false;
    let ready = false;
    let task: PDFDocumentLoadingTask | undefined;
    let renderedWidth = 0;
    let failedWidth: number | undefined;
    let queuedWidth: number | undefined;
    let resizeTimer: number | undefined;
    const printMedia = window.matchMedia?.("print");
    setStatus("loading");

    async function releaseTask() {
      const activeTask = task;
      task = undefined;
      try {
        await activeTask?.destroy();
      } catch {
        // A teardown error doesn't invalidate the already rendered sheets.
      }
    }

    const canUpgrade = (width: number) => width >= renderedWidth * upgradeRatio &&
      width !== failedWidth && !printMedia?.matches;

    function queueUpgrade() {
      if (!container || cancelled || running || !ready) return;
      const width = backingWidth(container);
      const nextWidth = canUpgrade(width) ? width : undefined;
      if (nextWidth === queuedWidth) return;
      window.clearTimeout(resizeTimer);
      queuedWidth = nextWidth;
      if (nextWidth === undefined) return;
      resizeTimer = window.setTimeout(() => {
        queuedWidth = undefined;
        const currentWidth = backingWidth(container);
        if (canUpgrade(currentWidth)) void load(currentWidth);
      }, resizeDelayMs);
    }

    async function load(upgradeWidth?: number) {
      if (!container || cancelled) return;
      running = true;
      try {
        const pdfjs = await import("pdfjs-dist");
        if (cancelled) return;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        task = pdfjs.getDocument({ url, useWasm: false });
        const pdf = await task.promise;
        const width = upgradeWidth ?? backingWidth(container);
        for (let number = 1; !cancelled && number <= pdf.numPages; number++) {
          const current = upgradeWidth === undefined ? undefined : container.children[number - 1]?.querySelector("canvas");
          if (current && current.width >= width) continue;
          const page = await pdf.getPage(number);
          if (cancelled) return;
          const original = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: width / original.width });
          const canvas = await renderCanvas(page, viewport, width);
          if (cancelled) return;
          if (upgradeWidth !== undefined) {
            current?.replaceWith(canvas);
          } else {
            const figure = await createPageFigure(page, viewport, canvas);
            if (!cancelled) container.append(figure);
          }
        }
        if (!cancelled) {
          renderedWidth = width;
          failedWidth = undefined;
          if (upgradeWidth === undefined) {
            ready = true;
            setStatus("ready");
          }
        }
      } catch {
        if (!cancelled) {
          if (upgradeWidth === undefined) setStatus("error");
          else failedWidth = upgradeWidth;
        }
      } finally {
        await releaseTask();
        running = false;
        queueUpgrade();
      }
    }

    // Keep existing sheets for shrinking and minor growth; rerasterize only after substantial growth settles.
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(queueUpgrade);
    observer?.observe(container);
    window.addEventListener("resize", queueUpgrade);
    // Let an immediate effect replay or unmount cancel before importing PDF.js.
    queueMicrotask(() => { void load(); });
    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener("resize", queueUpgrade);
      window.clearTimeout(resizeTimer);
      container.replaceChildren();
      void releaseTask();
    };
  }, [url]);

  return <DocumentStyled aria-label="Resume document">
    {status === "loading" && <p role="status">Loading resume…</p>}
    {status === "error" && <p role="alert">The preview could not load every page. Use Download Resume for the complete PDF.</p>}
    <div ref={pages} className="resume-pages" aria-busy={status === "loading"} />
  </DocumentStyled>;
}

const DocumentStyled = styled.section`
  width: min(calc(100% - 1.5rem), ${maxSheetWidth}px);
  margin: clamp(16px, 4vw, 36px) auto 0;
  > p { padding: 12px; text-align: center; }
  .resume-pages { display: grid; gap: 16px; }
  figure { position: relative; min-width: 0; background-color: var(--surface-thumb); box-shadow: var(--shadow-sheet); }
  canvas { display: block; width: 100%; height: auto; }
  .resume-page-text {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
  .resume-pdf-link {
    position: absolute;
    &:hover { background: rgba(var(--accent-rgb), .14); }
    &:focus-visible { outline: 2px solid var(--focus-on-paper); outline-offset: 2px; }
  }
  @media print {
    width: 100%; margin: 0;
    .resume-pages { display: block; }
    figure { box-shadow: none; break-inside: avoid; }
    figure + figure { break-before: page; }
  }
`;
