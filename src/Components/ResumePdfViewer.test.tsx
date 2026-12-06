import { act, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import ResumePdfViewer from "./ResumePdfViewer";

const { getDocument } = vi.hoisted(() => ({ getDocument: vi.fn() }));
vi.mock("pdfjs-dist", () => ({ getDocument, GlobalWorkerOptions: {} }));

const url = "/assets/resume.pdf";
beforeEach(() => { getDocument.mockReset(); });

test("renders every page in order with original proportions and readable text", async () => {
  const getPage = vi.fn(async (pageNumber: number) => ({
    pageNumber,
    getViewport: ({ scale }: { scale: number }) => ({ width: 500 * scale, height: 750 * scale }),
    render: () => ({ promise: Promise.resolve() }),
    getTextContent: async () => ({ items: [{ str: `Text on page ${pageNumber}` }] }),
    getAnnotations: async () => [],
  }));
  const destroy = vi.fn().mockResolvedValue(undefined);
  getDocument.mockReturnValue({ promise: Promise.resolve({ numPages: 3, getPage }), destroy });

  const { unmount } = render(<ResumePdfViewer url={url} />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading resume");
  const last = await screen.findByRole("figure", { name: "Resume page 3" });
  expect(last).toHaveTextContent("Text on page 3");
  expect(last.querySelector("canvas")!.height / last.querySelector("canvas")!.width).toBeCloseTo(1.5);
  expect(screen.getAllByRole("figure").map(figure => figure.getAttribute("aria-label"))).toEqual([
    "Resume page 1", "Resume page 2", "Resume page 3",
  ]);
  expect(getDocument).toHaveBeenCalledWith({ url, useWasm: false });
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  unmount();
  expect(destroy).toHaveBeenCalledOnce();
});

test("adds responsive hit areas for valid PDF links and skips unsupported actions", async () => {
  const getAnnotations = vi.fn().mockResolvedValue([
    { subtype: "Link", url: "https://mallireddy09.github.io/mallireddy09/?ref=resume#about", rect: [50, 200, 90, 220] },
    { subtype: "Link", url: "https://www.linkedin.com/in/example/", rect: [100, 200, 140, 220] },
    { subtype: "Link", url: "mailto:example@example.com", rect: [150, 200, 190, 220] },
    { subtype: "Link", url: "javascript:void(0)", rect: [200, 200, 240, 220] },
    { subtype: "Link", url: "https://example.com", rect: [200, 200, 200, 220] },
    { subtype: "Link", url: "https://example.com", rect: [200] },
    { subtype: "Text", url: "https://example.com", rect: [200, 200, 240, 220] },
  ]);
  const getPage = async () => ({
    pageNumber: 1,
    getViewport: () => ({
      width: 400, height: 800,
      convertToViewportPoint: (x: number, y: number) => [x, 800 - y],
    }),
    render: () => ({ promise: Promise.resolve() }),
    getTextContent: async () => ({ items: [] }),
    getAnnotations,
  });
  getDocument.mockReturnValue({
    promise: Promise.resolve({ numPages: 1, getPage }),
    destroy: vi.fn().mockResolvedValue(undefined),
  });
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
  expect(screen.getAllByRole("link")).toHaveLength(3);
  expect(getAnnotations).toHaveBeenCalledWith({ intent: "display" });
});

test("failed display leaves a clear fallback message", async () => {
  getDocument.mockImplementation(() => ({
    promise: Promise.reject(new Error("Unreadable PDF")),
    destroy: vi.fn().mockResolvedValue(undefined),
  }));
  render(<ResumePdfViewer url={url} />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Use Download Resume");
  expect(screen.queryByRole("figure")).not.toBeInTheDocument();
});

test("unmount cancels a pending load without requesting pages", async () => {
  const { promise, resolve } = Promise.withResolvers<{ numPages: number; getPage: ReturnType<typeof vi.fn> }>();
  const getPage = vi.fn();
  const destroy = vi.fn().mockResolvedValue(undefined);
  getDocument.mockReturnValue({ promise, destroy });
  const { unmount } = render(<ResumePdfViewer url={url} />);
  await waitFor(() => expect(getDocument).toHaveBeenCalledOnce());
  unmount();
  await act(() => resolve({ numPages: 1, getPage }));
  expect(destroy).toHaveBeenCalledOnce();
  expect(getPage).not.toHaveBeenCalled();
});
