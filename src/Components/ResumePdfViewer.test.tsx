import { act, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { vi } from "vitest";
import ResumePdfViewer from "./ResumePdfViewer";

const { getDocument } = vi.hoisted(() => ({ getDocument: vi.fn() }));
vi.mock("pdfjs-dist", () => ({ getDocument, GlobalWorkerOptions: {} }));

const url = "/assets/resume.pdf";
let sheetWidth: number;
let notifySheetResize: () => void;

beforeEach(() => {
  getDocument.mockReset();
  sheetWidth = 400;
  vi.stubGlobal("devicePixelRatio", 1);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => new DOMRect(0, 0, sheetWidth, 0));
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: () => void) { notifySheetResize = callback; }
    observe() {}
    disconnect() {}
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function mockPage(pageNumber: number, pageWidth = 500, pageHeight = 750) {
  return {
    pageNumber,
    getViewport: ({ scale }: { scale: number }) => ({
      width: pageWidth * scale,
      height: pageHeight * scale,
      convertToViewportPoint: (x: number, y: number) => [x * scale, (pageHeight - y) * scale],
    }),
    render: vi.fn().mockReturnValue({ promise: Promise.resolve() }),
    getTextContent: vi.fn().mockResolvedValue({ items: [{ str: `Text on page ${pageNumber}` }] }),
    getAnnotations: vi.fn().mockResolvedValue([]),
  };
}

function mockDocument(...pages: ReturnType<typeof mockPage>[]) {
  const getPage = vi.fn(async (number: number) => pages[number - 1]);
  const destroy = vi.fn().mockResolvedValue(undefined);
  getDocument.mockReturnValueOnce({ promise: Promise.resolve({ numPages: pages.length, getPage }), destroy });
  return { getPage, destroy };
}

test("renders every page in order with original proportions and readable text", async () => {
  const { getPage, destroy } = mockDocument(mockPage(1), mockPage(2), mockPage(3));

  const { unmount } = render(<ResumePdfViewer url={url} />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading resume");
  const last = await screen.findByRole("figure", { name: "Resume page 3" });
  expect(last).toHaveTextContent("Text on page 3");
  expect(last.querySelector("canvas")!.height / last.querySelector("canvas")!.width).toBeCloseTo(1.5);
  expect(screen.getAllByRole("figure").map(figure => figure.getAttribute("aria-label"))).toEqual([
    "Resume page 1", "Resume page 2", "Resume page 3",
  ]);
  expect(getPage.mock.calls).toEqual([[1], [2], [3]]);
  expect(getDocument).toHaveBeenCalledWith({ url, useWasm: false });
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(destroy).toHaveBeenCalledOnce();
  unmount();
  expect(destroy).toHaveBeenCalledOnce();
});

test.each([
  { cssWidth: 320.25, dpr: 3, pixelWidth: 641 },
  { cssWidth: 400, dpr: 1.5, pixelWidth: 600 },
  { cssWidth: 1_200, dpr: 3, pixelWidth: 1_720 },
  { cssWidth: 400, dpr: 0, pixelWidth: 400 },
])("sizes a $cssWidth CSS px sheet at DPR $dpr to $pixelWidth backing pixels", async ({ cssWidth, dpr, pixelWidth }) => {
  sheetWidth = cssWidth;
  vi.stubGlobal("devicePixelRatio", dpr);
  mockDocument(mockPage(1, 800, 400));
  render(<ResumePdfViewer url={url} />);
  const canvas = (await screen.findByRole("figure")).querySelector("canvas")!;
  expect(canvas.width).toBe(pixelWidth);
  expect(canvas.height).toBe(Math.ceil(pixelWidth / 2));
});

test("clamps responsive hit areas to the sheet and rejects invalid links", async () => {
  sheetWidth = 600;
  const page = mockPage(1, 400, 800);
  page.getAnnotations.mockResolvedValue([
    { subtype: "Link", url: "https://mallireddy09.github.io/mallireddy09/?ref=resume#about", rect: [50, 200, 90, 220] },
    { subtype: "Link", url: "https://www.linkedin.com/in/example/", rect: [100, 200, 140, 220] },
    { subtype: "Link", url: "mailto:example@example.com", rect: [150, 200, 190, 220] },
    { subtype: "Link", url: "http://lower.example", rect: [-40, -80, 60, 40] },
    { subtype: "Link", url: "https://upper.example", rect: [450, 850, 350, 700] },
    { subtype: "Link", url: "https://outside.example", rect: [420, 200, 440, 220] },
    { subtype: "Link", url: "https://nonfinite.example", rect: [Infinity, 200, 440, 220] },
    { subtype: "Link", url: "https://overflow.example", rect: [-Number.MAX_VALUE, 200, Number.MAX_VALUE, 220] },
    { subtype: "Link", url: "not a URL", rect: [200, 200, 240, 220] },
    { subtype: "Link", url: "javascript:void(0)", rect: [200, 200, 240, 220] },
    { subtype: "Link", url: "data:text/html,hello", rect: [200, 200, 240, 220] },
    { subtype: "Link", url: "https://example.com", rect: [200, 200, 200, 220] },
    { subtype: "Link", url: "https://example.com", rect: [200] },
    { subtype: "Text", url: "https://example.com", rect: [200, 200, 240, 220] },
  ]);
  mockDocument(page);
  render(<ResumePdfViewer url={url} />);
  const portfolio = await screen.findByRole("link", { name: "Portfolio" });
  expect(portfolio).toHaveAttribute("href", `${import.meta.env.BASE_URL}?ref=resume#about`);
  expect(portfolio).not.toHaveAttribute("target");
  expect(portfolio.style.top).toBe("72.5%");
  expect(portfolio.style.width).toBe("10%");
  const linkedin = screen.getByRole("link", { name: "LinkedIn" });
  expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/example/");
  expect(linkedin).toHaveAttribute("target", "_blank");
  expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");
  expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:example@example.com");
  expect(screen.getByRole("link", { name: "lower.example" })).toHaveStyle({ left: "0%", top: "95%", width: "15%", height: "5%" });
  expect(screen.getByRole("link", { name: "upper.example" })).toHaveStyle({ left: "87.5%", top: "0%", width: "12.5%", height: "12.5%" });
  expect(screen.getAllByRole("link")).toHaveLength(5);
  expect(page.getAnnotations).toHaveBeenCalledWith({ intent: "display" });
});

test("a rejected document load releases the task, even if teardown also rejects", async () => {
  const destroy = vi.fn().mockRejectedValue(new Error("Worker teardown failed"));
  getDocument.mockImplementationOnce(() => ({
    promise: Promise.reject(new Error("Unreadable PDF")),
    destroy,
  }));
  const { unmount } = render(<ResumePdfViewer url={url} />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Use Download Resume");
  expect(screen.queryByRole("figure")).not.toBeInTheDocument();
  expect(destroy).toHaveBeenCalledOnce();
  unmount();
  expect(destroy).toHaveBeenCalledOnce();
});

test("a later render failure preserves the ordered prefix without requesting more pages", async () => {
  const failingPage = mockPage(3);
  const { promise, reject } = Promise.withResolvers<void>();
  failingPage.render.mockReturnValue({ promise });
  const { getPage, destroy } = mockDocument(mockPage(1), mockPage(2), failingPage, mockPage(4));
  const { unmount } = render(<ResumePdfViewer url={url} />);
  await waitFor(() => expect(failingPage.render).toHaveBeenCalledOnce());
  expect(getPage.mock.calls).toEqual([[1], [2], [3]]);
  expect(destroy).not.toHaveBeenCalled();
  await act(() => reject(new Error("Page failed")));
  expect(screen.getByRole("alert")).toHaveTextContent("Use Download Resume");
  expect(screen.getAllByRole("figure").map(figure => figure.getAttribute("aria-label"))).toEqual([
    "Resume page 1", "Resume page 2",
  ]);
  expect(getPage.mock.calls).toEqual([[1], [2], [3]]);
  expect(destroy).toHaveBeenCalledOnce();
  unmount();
  expect(destroy).toHaveBeenCalledOnce();
});

test("unmount cancels a pending load without requesting pages", async () => {
  const { promise, resolve } = Promise.withResolvers<{ numPages: number; getPage: ReturnType<typeof vi.fn> }>();
  const getPage = vi.fn();
  const destroy = vi.fn().mockResolvedValue(undefined);
  getDocument.mockReturnValue({ promise, destroy });
  const { unmount } = render(<ResumePdfViewer url={url} />);
  await waitFor(() => expect(getDocument).toHaveBeenCalledOnce());
  unmount();
  expect(destroy).toHaveBeenCalledOnce();
  await act(() => resolve({ numPages: 1, getPage }));
  expect(destroy).toHaveBeenCalledOnce();
  expect(getPage).not.toHaveBeenCalled();
});

test("a URL change releases an in-flight render and ignores its stale result", async () => {
  const oldPage = mockPage(1);
  const { promise, resolve } = Promise.withResolvers<void>();
  oldPage.render.mockReturnValue({ promise });
  const previous = mockDocument(oldPage, mockPage(2));
  const newPage = mockPage(1);
  newPage.getTextContent.mockResolvedValue({ items: [{ str: "Replacement document" }] });
  const replacement = mockDocument(newPage);
  const { rerender, unmount } = render(<ResumePdfViewer url={url} />);
  await waitFor(() => expect(oldPage.render).toHaveBeenCalledOnce());
  rerender(<ResumePdfViewer url="/other.pdf" />);
  expect(previous.destroy).toHaveBeenCalledOnce();
  expect(await screen.findByText("Replacement document")).toBeInTheDocument();
  await act(() => resolve());
  expect(screen.getAllByRole("figure")).toHaveLength(1);
  expect(oldPage.getTextContent).not.toHaveBeenCalled();
  expect(previous.getPage.mock.calls).toEqual([[1]]);
  expect(getDocument).toHaveBeenLastCalledWith({ url: "/other.pdf", useWasm: false });
  expect(previous.destroy).toHaveBeenCalledOnce();
  expect(replacement.destroy).toHaveBeenCalledOnce();
  unmount();
  expect(replacement.destroy).toHaveBeenCalledOnce();
});

test("effect replay in Strict Mode creates no task for the cancelled mount", async () => {
  const { destroy } = mockDocument(mockPage(1));
  const { unmount } = render(<StrictMode><ResumePdfViewer url={url} /></StrictMode>);
  expect(await screen.findByRole("figure")).toBeInTheDocument();
  expect(getDocument).toHaveBeenCalledOnce();
  expect(destroy).toHaveBeenCalledOnce();
  unmount();
  expect(destroy).toHaveBeenCalledOnce();
});

test("keeps existing sheets until substantial growth settles and refreshes only the canvas", async () => {
  const page = mockPage(1);
  page.getAnnotations.mockResolvedValue([{ subtype: "Link", url: "https://example.com", rect: [10, 10, 30, 30] }]);
  mockDocument(page);
  const upgradedPage = mockPage(1);
  const upgraded = mockDocument(upgradedPage);
  const { unmount } = render(<ResumePdfViewer url={url} />);
  const figure = await screen.findByRole("figure");
  const link = screen.getByRole("link");
  link.focus();
  vi.useFakeTimers();

  sheetWidth = 300;
  notifySheetResize();
  sheetWidth = 479;
  notifySheetResize();
  await act(() => vi.advanceTimersByTimeAsync(250));
  expect(figure.querySelector("canvas")!.width).toBe(400);
  expect(getDocument).toHaveBeenCalledOnce();

  sheetWidth = 480;
  notifySheetResize();
  await act(() => vi.advanceTimersByTimeAsync(120));
  sheetWidth = 650;
  notifySheetResize();
  await act(() => vi.advanceTimersByTimeAsync(120));
  expect(getDocument).toHaveBeenCalledOnce();
  await act(() => vi.advanceTimersByTimeAsync(120));
  expect(figure.querySelector("canvas")!.width).toBe(650);
  expect(screen.getByRole("link")).toBe(link);
  expect(link).toHaveFocus();
  expect(upgradedPage.getTextContent).not.toHaveBeenCalled();
  expect(upgradedPage.getAnnotations).not.toHaveBeenCalled();
  expect(getDocument).toHaveBeenCalledTimes(2);
  expect(upgraded.destroy).toHaveBeenCalledOnce();

  // A resolution change can occur without any change to the sheet's CSS width.
  vi.stubGlobal("devicePixelRatio", 2);
  window.dispatchEvent(new Event("resize"));
  unmount();
  await act(() => vi.advanceTimersByTimeAsync(250));
  expect(getDocument).toHaveBeenCalledTimes(2);
  expect(upgraded.destroy).toHaveBeenCalledOnce();
});

test("a failed resolution upgrade keeps the complete preview and does not retry the same size", async () => {
  mockDocument(mockPage(1), mockPage(2));
  const badPage = mockPage(2);
  badPage.render.mockImplementation(() => ({ promise: Promise.reject(new Error("Upgrade failed")) }));
  const upgraded = mockDocument(mockPage(1), badPage);
  render(<ResumePdfViewer url={url} />);
  await screen.findByRole("figure", { name: "Resume page 2" });
  vi.useFakeTimers();

  vi.stubGlobal("devicePixelRatio", 2);
  window.dispatchEvent(new Event("resize"));
  await act(() => vi.advanceTimersByTimeAsync(250));
  expect(screen.getAllByRole("figure").map(figure => figure.querySelector("canvas")!.width)).toEqual([800, 400]);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(upgraded.destroy).toHaveBeenCalledOnce();
  notifySheetResize();
  await act(() => vi.advanceTimersByTimeAsync(250));
  expect(getDocument).toHaveBeenCalledTimes(2);
});

test("a failed maximum-width upgrade allows a smaller upgrade without degrading sharper pages", async () => {
  mockDocument(mockPage(1), mockPage(2));
  const failing = mockPage(2);
  failing.render.mockImplementation(() => ({ promise: Promise.reject(new Error("Upgrade failed once")) }));
  mockDocument(mockPage(1), failing);
  const recovery = mockDocument(mockPage(1), mockPage(2));
  render(<ResumePdfViewer url={url} />);
  await screen.findByRole("figure", { name: "Resume page 2" });
  vi.useFakeTimers();
  const widths = () => screen.getAllByRole("figure").map(figure => figure.querySelector("canvas")!.width);

  sheetWidth = 860;
  notifySheetResize();
  await act(() => vi.advanceTimersByTimeAsync(250));
  expect(widths()).toEqual([860, 400]);

  sheetWidth = 650;
  notifySheetResize();
  await act(() => vi.advanceTimersByTimeAsync(250));
  expect(widths()).toEqual([860, 650]);
  expect(recovery.getPage.mock.calls).toEqual([[2]]);
});

test("a resize during teardown waits for release and still upgrades to the latest width", async () => {
  const first = mockDocument(mockPage(1));
  const upgraded = mockDocument(mockPage(1));
  const { promise, resolve } = Promise.withResolvers<void>();
  first.destroy.mockReturnValue(promise);
  render(<ResumePdfViewer url={url} />);
  const figure = await screen.findByRole("figure");
  expect(first.destroy).toHaveBeenCalledOnce();
  vi.useFakeTimers();

  sheetWidth = 700;
  notifySheetResize();
  await act(() => vi.advanceTimersByTimeAsync(250));
  expect(getDocument).toHaveBeenCalledOnce();

  await act(() => resolve());
  await act(() => vi.advanceTimersByTimeAsync(250));
  expect(figure.querySelector("canvas")!.width).toBe(700);
  expect(first.destroy).toHaveBeenCalledOnce();
  expect(upgraded.destroy).toHaveBeenCalledOnce();
});
