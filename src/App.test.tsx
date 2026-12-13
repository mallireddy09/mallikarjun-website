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

test("sidebar starts closed and cycles keyboard focus while open", async () => {
  const { container } = render(<MemoryRouter><App /></MemoryRouter>);
  expect(await screen.findByTestId("particles")).toBeInTheDocument();
  const sidebar = container.querySelector<HTMLElement>("#site-sidebar")!;
  const menuButton = screen.getByRole("button", { name: "Open menu" });
  expect(sidebar).toHaveAttribute("aria-hidden", "true");
  expect(sidebar).toHaveAttribute("inert");
  expect(menuButton).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main-content");
  const main = screen.getByRole("main");
  expect(main).toHaveAttribute("id", "main-content");
  expect(main).toHaveAttribute("tabindex", "-1");

  fireEvent.click(menuButton);
  expect(screen.getByRole("dialog", { name: "Site navigation" })).toHaveAttribute("aria-modal", "true");
  expect(main).toHaveAttribute("inert");
  expect(sidebar).toHaveAttribute("aria-hidden", "false");
  expect(sidebar).not.toHaveAttribute("inert");
  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  const theme = screen.getByRole("button", { name: "Toggle theme" });
  const items = [...sidebar.querySelectorAll<HTMLElement>("a[href], input"), theme, menuButton];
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
  expect(sidebar).toHaveAttribute("aria-hidden", "true");
  expect(sidebar).toHaveAttribute("inert");
  expect(menuButton).toHaveFocus();
  expect(document.body).not.toHaveClass("nav-open");
  expect(main).not.toHaveAttribute("inert");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("theme and motion controls report their state without trapping desktop focus", () => {
  media.matches = true;
  const { container } = render(<MemoryRouter><App /></MemoryRouter>);
  const theme = screen.getByRole("button", { name: "Toggle theme" });
  expect(theme).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(theme);
  expect(theme).toHaveAttribute("aria-pressed", "true");
  const motion = screen.getByRole("checkbox", { name: "Reduce motion" });
  expect(motion).not.toBeChecked();
  fireEvent.click(motion);
  expect(motion).toBeChecked();
  expect(container.querySelector(".App")).toHaveAttribute("data-reduced-motion");
  fireEvent.click(motion);
  expect(container.querySelector(".App")).not.toHaveAttribute("data-reduced-motion");
  expect(screen.getByRole("main")).not.toHaveAttribute("inert");
});

test.each([0, 1, 400, 779])("a drawer reopened after %d ms ignores its old dismissal timer", elapsed => {
  vi.useFakeTimers();
  const { container } = render(<MemoryRouter><App /><div id="about" /></MemoryRouter>);
  const target = container.querySelector<HTMLElement>("#about")!;
  target.scrollIntoView = vi.fn();
  const menuButton = screen.getByRole("button", { name: "Open menu" });

  fireEvent.click(menuButton);
  fireEvent.click(container.querySelector('#site-sidebar a[href="#about"]')!);
  act(() => vi.advanceTimersByTime(elapsed));
  fireEvent.click(menuButton);
  fireEvent.click(menuButton);
  act(() => vi.advanceTimersByTime(950));

  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  expect(container.querySelector("#site-sidebar")).not.toHaveAttribute("inert");
  expect(document.body).toHaveClass("nav-open");
});

test("overlay and section links close the sidebar and restore menu focus", async () => {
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
  fireEvent.click(container.querySelector('#site-sidebar a[href="#about"]')!);
  expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "instant", block: "start" });
  expect(screen.getByLabelText("Router location")).toHaveTextContent("/?ref=shared#about");
  expect(container.querySelector('#site-sidebar a[href="#about"]')!).toHaveAttribute("aria-current", "location");
  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await waitFor(() => expect(menuButton).toHaveAttribute("aria-expanded", "false"));
  expect(menuButton).toHaveFocus();
});

test("desktop sidebar starts open without blocking content and stays open after navigation", () => {
  media.matches = true;
  const { container } = render(
    <MemoryRouter><App /><div id="about" /></MemoryRouter>
  );
  const sidebar = container.querySelector<HTMLElement>("#site-sidebar")!;
  const menuButton = screen.getByRole("button", { name: "Close menu" });
  const themeButton = screen.getByRole("button", { name: "Toggle theme" });
  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  expect(sidebar).not.toHaveAttribute("inert");
  expect(screen.queryByRole("button", { name: "Close navigation" })).not.toBeInTheDocument();
  expect(document.body).not.toHaveClass("nav-open");
  expect(sidebar.querySelector('a[href="#home"]')).not.toHaveFocus();
  themeButton.focus();
  const tab = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
  themeButton.dispatchEvent(tab);
  expect(tab.defaultPrevented).toBe(false);

  container.querySelector<HTMLElement>("#about")!.scrollIntoView = vi.fn();
  fireEvent.click(sidebar.querySelector('a[href="#about"]')!);
  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(menuButton);
  expect(sidebar).toHaveAttribute("inert");
  expect(menuButton).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(menuButton);
  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  expect(document.body).not.toHaveClass("nav-open");
});

test.each([true, false])("returning from Resume preserves desktop sidebar open=%s", open => {
  media.matches = true;
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const { container } = render(
    <MemoryRouter basename="/portfolio" initialEntries={["/portfolio/"]}>
      <App />
      <Link to="/resume/">Open Resume</Link>
    </MemoryRouter>,
  );
  if (!open) fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
  fireEvent.click(screen.getByRole("link", { name: "Open Resume" }));
  expect(container.querySelector("#site-sidebar")).toBeNull();

  fireEvent.click(screen.getByRole("link", { name: "Back to portfolio" }));
  expect(container.querySelector("#site-sidebar")).toHaveAttribute("aria-hidden", String(!open));
  expect(screen.getByRole("button", { name: open ? "Close menu" : "Open menu" }))
    .toHaveAttribute("aria-expanded", String(open));
});

test("crossing the desktop breakpoint resets the menu to the device default", () => {
  media.matches = true;
  const { container, unmount } = render(<MemoryRouter><App /></MemoryRouter>);
  const sidebar = container.querySelector<HTMLElement>("#site-sidebar")!;
  act(() => onMediaChange({ matches: false }));
  expect(sidebar).toHaveAttribute("inert");
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  expect(document.body).toHaveClass("nav-open");
  act(() => onMediaChange({ matches: true }));
  expect(sidebar).not.toHaveAttribute("inert");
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
  fireEvent.click(container.querySelector('#site-sidebar a[href="#about"]')!);
  expect(menu).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(menu);
  fireEvent.click(menu);
  act(() => vi.advanceTimersByTime(1000));
  expect(menu).toHaveAttribute("aria-expanded", "true");
  unmount();
});
