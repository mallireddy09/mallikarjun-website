import { vi, type Mock } from "vitest";
import { act } from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { createPath, Link, MemoryRouter, useLocation } from "react-router-dom";
import App from "./App";

vi.mock("./Components/Particle", () => ({ default: () => <div data-testid="particles" /> }));
vi.mock("./Components/ResumePdfViewer", () => ({ default: () => null }));
vi.mock("./Pages/PortfolioPage", () => ({ default: () => null }));

const originalMatchMedia = window.matchMedia;
interface MockMediaQueryList extends MediaQueryList {
  matches: boolean;
  addEventListener: Mock;
  removeEventListener: Mock;
}
let media: MockMediaQueryList;
let onMediaChange: (event: Pick<MediaQueryListEvent, "matches">) => void;

beforeEach(() => {
  media = {
    matches: false,
    media: "(min-width: 1201px) and (pointer: fine)",
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
    addEventListener: vi.fn((_event: string, listener: typeof onMediaChange) => { onMediaChange = listener; }),
    removeEventListener: vi.fn(),
  };
  window.matchMedia = vi.fn(query => query === media.media ? media : {
    ...media, media: query, matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  window.matchMedia = originalMatchMedia;
  window.history.replaceState(null, "", "/");
});

test("mobile drawer starts closed and cycles keyboard focus while open", async () => {
  const { container } = render(<MemoryRouter><App /></MemoryRouter>);
  expect(await screen.findByTestId("particles")).toBeInTheDocument();
  const nav = container.querySelector<HTMLElement>("#site-nav")!;
  const menuButton = screen.getByRole("button", { name: "Open menu" });
  expect(nav).toHaveAttribute("aria-hidden", "true");
  expect(nav).toHaveAttribute("inert");
  expect(menuButton).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main-content");
  const main = screen.getByRole("main");
  expect(main).toHaveAttribute("id", "main-content");
  expect(main).toHaveAttribute("tabindex", "-1");

  fireEvent.click(menuButton);
  expect(screen.getByRole("dialog", { name: "Site navigation" })).toHaveAttribute("aria-modal", "true");
  expect(main).toHaveAttribute("inert");
  expect(nav).toHaveAttribute("aria-hidden", "false");
  expect(nav).not.toHaveAttribute("inert");
  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  const theme = screen.getByRole("button", { name: "Toggle theme" });
  const items = [...nav.querySelectorAll<HTMLElement>("a[href]"), theme, menuButton];
  expect(nav.querySelector("input")).toBeNull();
  expect(screen.queryByRole("checkbox", { name: "Reduce motion" })).not.toBeInTheDocument();
  expect(items[0]).toHaveFocus();
  await act(async () => {
    for (const [index, item] of items.entries()) {
      item.focus();
      fireEvent.keyDown(window, { key: "Tab" });
      expect(items[(index + 1) % items.length]).toHaveFocus();
      item.focus();
      fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
      expect(items[(index + items.length - 1) % items.length]).toHaveFocus();
    }
    fireEvent.keyDown(window, { key: "Escape" });
  });
  expect(nav).toHaveAttribute("aria-hidden", "true");
  expect(nav).toHaveAttribute("inert");
  expect(menuButton).toHaveFocus();
  expect(document.body).not.toHaveClass("nav-open");
  expect(main).not.toHaveAttribute("inert");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("theme changes preserve initialization and other root classes", () => {
  const root = document.documentElement;
  const original = root.className;
  try {
    root.className = "js dark-theme custom";
    render(<MemoryRouter><App /></MemoryRouter>);
    const toggle = screen.getByRole("button", { name: "Toggle theme" });
    for (const theme of ["light-theme", "dark-theme"]) {
      fireEvent.click(toggle);
      expect(root).toHaveClass(`js custom ${theme}`, { exact: true });
    }
  } finally {
    root.className = original;
  }
});

test("desktop horizontal header exposes theme control without a Reduce motion checkbox or focus trap", () => {
  media.matches = true;
  const { container } = render(<MemoryRouter><App /></MemoryRouter>);
  const header = screen.getByRole("banner");
  expect(header).toHaveAttribute("id", "site-nav");
  expect(header).toHaveClass("site-topbar");
  expect(header).toHaveAttribute("aria-hidden", "false");
  expect(header).not.toHaveAttribute("inert");
  expect(screen.queryByRole("button", { name: /menu/i })).not.toBeInTheDocument();

  const theme = screen.getByRole("button", { name: "Toggle theme" });
  expect(header).toContainElement(theme);
  expect(theme).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(theme);
  expect(theme).toHaveAttribute("aria-pressed", "true");

  expect(screen.queryByRole("checkbox", { name: "Reduce motion" })).not.toBeInTheDocument();
  expect(container.querySelector(".App")).not.toHaveAttribute("data-reduced-motion");
  expect(screen.getByRole("main")).not.toHaveAttribute("inert");
  expect(screen.getByRole("contentinfo")).toHaveTextContent("Mallikarjun Reddy");
});

test.each([0, 1, 400, 779])("a drawer reopened after %d ms ignores its old dismissal timer", elapsed => {
  vi.useFakeTimers();
  const { container } = render(<MemoryRouter><App /><div id="about" /></MemoryRouter>);
  const target = container.querySelector<HTMLElement>("#about")!;
  target.scrollIntoView = vi.fn();
  const menuButton = screen.getByRole("button", { name: "Open menu" });

  fireEvent.click(menuButton);
  fireEvent.click(container.querySelector('#site-nav a[href="#about"]')!);
  act(() => vi.advanceTimersByTime(elapsed));
  fireEvent.click(menuButton);
  fireEvent.click(menuButton);
  act(() => vi.advanceTimersByTime(950));

  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  expect(container.querySelector("#site-nav")).not.toHaveAttribute("inert");
  expect(document.body).toHaveClass("nav-open");
});

test("overlay and section links close the mobile drawer and restore menu focus", async () => {
  function CurrentLocation() {
    return <output aria-label="Router location">{createPath(useLocation())}</output>;
  }
  const { container } = render(
    <MemoryRouter initialEntries={["/?ref=shared"]}>
      <App /><div id="about" /><CurrentLocation />
    </MemoryRouter>
  );
  const target = container.querySelector<HTMLElement>("#about")!;
  target.scrollIntoView = vi.fn();
  const menuButton = screen.getByRole("button", { name: "Open menu" });
  fireEvent.click(menuButton);
  expect(document.body).toHaveClass("nav-open");
  fireEvent.click(screen.getByRole("button", { name: "Close navigation" }));
  expect(document.body).not.toHaveClass("nav-open");
  expect(menuButton).toHaveFocus();

  fireEvent.click(menuButton);
  fireEvent.click(container.querySelector('#site-nav a[href="#about"]')!);
  expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "instant", block: "start" });
  expect(screen.getByLabelText("Router location")).toHaveTextContent("/?ref=shared#about");
  expect(container.querySelector('#site-nav a[href="#about"]')!).toHaveAttribute("aria-current", "location");
  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await waitFor(() => expect(menuButton).toHaveAttribute("aria-expanded", "false"));
  expect(menuButton).toHaveFocus();
});

test("desktop horizontal header stays visible after navigation and ignores Escape", () => {
  media.matches = true;
  const { container } = render(
    <MemoryRouter><App /><div id="about" /></MemoryRouter>
  );
  const nav = container.querySelector<HTMLElement>("#site-nav")!;
  const themeButton = screen.getByRole("button", { name: "Toggle theme" });
  expect(nav).not.toHaveAttribute("inert");
  expect(screen.queryByRole("button", { name: "Close navigation" })).not.toBeInTheDocument();
  expect(document.body).not.toHaveClass("nav-open");
  expect(nav.querySelector('a[href="#home"]')).not.toHaveFocus();
  themeButton.focus();
  const tab = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
  themeButton.dispatchEvent(tab);
  expect(tab.defaultPrevented).toBe(false);

  container.querySelector<HTMLElement>("#about")!.scrollIntoView = vi.fn();
  fireEvent.click(nav.querySelector('a[href="#about"]')!);
  fireEvent.keyDown(window, { key: "Escape" });
  expect(nav).toHaveAttribute("aria-hidden", "false");
  expect(nav).not.toHaveAttribute("inert");
});

test("returning from Resume restores the desktop horizontal navigation bar", () => {
  media.matches = true;
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const { container } = render(
    <MemoryRouter basename="/portfolio" initialEntries={["/portfolio/"]}>
      <App />
      <Link to="/resume/">Open Resume</Link>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("link", { name: "Open Resume" }));
  expect(container.querySelector("#site-nav")).toBeNull();

  fireEvent.click(screen.getByRole("link", { name: "Back to portfolio" }));
  expect(container.querySelector("#site-nav")).toHaveAttribute("aria-hidden", "false");
  expect(container.querySelector("#site-nav")).toHaveClass("site-topbar");
});

test("crossing the desktop breakpoint switches between horizontal header and closed mobile drawer", () => {
  media.matches = true;
  const { container, unmount } = render(<MemoryRouter><App /></MemoryRouter>);
  expect(container.querySelector("#site-nav")).toHaveClass("site-topbar");
  act(() => onMediaChange({ matches: false }));
  expect(container.querySelector("#site-nav")).toHaveAttribute("inert");
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  expect(document.body).toHaveClass("nav-open");
  act(() => onMediaChange({ matches: true }));
  expect(container.querySelector("#site-nav")).toHaveClass("site-topbar");
  expect(container.querySelector("#site-nav")).not.toHaveAttribute("inert");
  expect(document.body).not.toHaveClass("nav-open");
  expect(screen.queryByRole("button", { name: "Close navigation" })).not.toBeInTheDocument();
  unmount();
  expect(media.removeEventListener).toHaveBeenCalledWith("change", onMediaChange);
});

test("closing a reacting drawer cancels its pending dismissal before reopening", () => {
  vi.useFakeTimers();
  const { container, unmount } = render(<MemoryRouter><App /><div id="about" /></MemoryRouter>);
  container.querySelector<HTMLElement>("#about")!.scrollIntoView = vi.fn();
  const menu = screen.getByRole("button", { name: "Open menu" });
  fireEvent.click(menu);
  fireEvent.click(container.querySelector('#site-nav a[href="#about"]')!);
  expect(menu).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(menu);
  fireEvent.click(menu);
  act(() => vi.advanceTimersByTime(1000));
  expect(menu).toHaveAttribute("aria-expanded", "true");
  unmount();
});
