import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import App from "../App";
import ResumePage from "./ResumePage";

vi.mock("../Components/Particle", () => ({ default: () => <div data-testid="particles" /> }));
vi.mock("../Components/ResumePdfViewer", () => ({
  default: ({ url }: { url: string }) => <div data-testid="viewer" data-pdf={url} />,
}));
vi.mock("./PortfolioPage", () => ({ default: () => <h1>Portfolio</h1> }));

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

test("the toolbar and viewer use the same PDF asset under a deployment base", () => {
  const originalTitle = document.title;
  const { unmount } = render(
    <MemoryRouter basename="/portfolio" initialEntries={["/portfolio/resume/"]}>
      <ResumePage />
    </MemoryRouter>
  );
  const toolbar = within(screen.getByRole("banner"));
  expect(toolbar.getByRole("heading", { name: "Resume", level: 1 })).toBeInTheDocument();
  const download = toolbar.getByRole("link", { name: "Download Resume" });
  expect(download).toHaveAttribute("href", screen.getByTestId("viewer").getAttribute("data-pdf"));
  expect(new URL(download.getAttribute("href")!, window.location.href).pathname).toMatch(/\.pdf$/);
  expect(download).toHaveAttribute("download", "Mallikarjun_Reddy_Reddy_Resume.pdf");
  expect(toolbar.getByRole("link", { name: "Back to portfolio" })).toHaveAttribute("href", "/portfolio");
  expect(toolbar.getAllByRole("link")).toHaveLength(2);
  expect(document.title).toBe("Resume | Mallikarjun Reddy Reddy");
  unmount();
  expect(document.title).toBe(originalTitle);
});

test.each([
  ["/", "/resume"],
  ["/", "/resume/"],
  ["/", "/%72esume"],
  ["/mallireddy09", "/mallireddy09/res%75me/?source=preview#top"],
])("App at base %s renders %s without portfolio controls", async (basename, path) => {
  const { container } = render(
    <MemoryRouter basename={basename} initialEntries={[path]}><App /></MemoryRouter>
  );
  expect(await within(screen.getByRole("main")).findByRole("heading", { name: "Resume" })).toBeInTheDocument();
  expect(container.querySelector("#site-sidebar")).toBeNull();
  expect(screen.queryByRole("button", { name: "Toggle theme" })).not.toBeInTheDocument();
  expect(screen.queryByTestId("particles")).not.toBeInTheDocument();
  expect(screen.getByTestId("viewer")).toBeInTheDocument();
});

test("App retains the portfolio layout at the deployment root", () => {
  const { container } = render(
    <MemoryRouter basename="/mallireddy09" initialEntries={["/mallireddy09/"]}><App /></MemoryRouter>
  );
  expect(container.querySelector("#site-sidebar")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Portfolio" })).toBeInTheDocument();
  expect(screen.queryByTestId("viewer")).not.toBeInTheDocument();
});

test("a path below the resume route is a miss rather than the resume or the portfolio", () => {
  const { container } = render(
    <MemoryRouter basename="/mallireddy09" initialEntries={["/mallireddy09/resume/history"]}><App /></MemoryRouter>
  );
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  expect(container.querySelector("#site-sidebar")).toBeNull();
  expect(screen.queryByTestId("viewer")).not.toBeInTheDocument();
});
