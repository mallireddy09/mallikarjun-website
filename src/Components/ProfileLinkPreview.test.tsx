import { act, fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import ProfileLinkPreview from "./ProfileLinkPreview";

let hoverMatches = true;

beforeEach(() => {
  hoverMatches = true;
  vi.useFakeTimers();
  vi.stubGlobal("ResizeObserver", class {
    observe = vi.fn();
    disconnect = vi.fn();
  });
  vi.stubGlobal("matchMedia", () => ({
    get matches() { return hoverMatches; },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function renderPreview(props: { label?: string; href?: string; kind?: "resume" | "github"; handle?: string } = {}) {
  const { label = "GitHub", href = "https://github.com/mallireddy09", kind = "github", handle = "mallireddy09" } = props;
  const onClick = vi.fn(event => event.preventDefault());
  render(
    <div className="hero-intro">
      <div className="social">
        {kind === "resume" ? (
          <ProfileLinkPreview label={label} href={href} kind="resume">
            <a href={href} onClick={onClick}>{label}</a>
          </ProfileLinkPreview>
        ) : (
          <ProfileLinkPreview label={label} href={href} kind="github" handle={handle}>
            <a href={href} onClick={onClick}>{label}</a>
          </ProfileLinkPreview>
        )}
      </div>
    </div>,
  );
  const intro = document.querySelector<HTMLElement>(".hero-intro")!;
  const social = document.querySelector<HTMLElement>(".social")!;
  const link = screen.getByRole("link", { name: label });
  vi.spyOn(intro, "getBoundingClientRect").mockReturnValue(new DOMRect(20, 40, 500, 400));
  vi.spyOn(social, "getBoundingClientRect").mockReturnValue(new DOMRect(20, 360, 300, 48));
  vi.spyOn(link, "getBoundingClientRect").mockReturnValue(new DOMRect(20, 360, 120, 48));
  vi.spyOn(link, "matches").mockReturnValue(false);
  return { link, onClick };
}

test("resume link resets mouse pointer state on click and wires aria-describedby on focus", () => {
  const { link } = renderPreview({ label: "Resume", href: "/resume/", kind: "resume" });
  fireEvent.pointerDown(link, { pointerType: "mouse" });
  fireEvent.click(link);
  fireEvent.blur(link);
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  expect(link).not.toHaveAttribute("aria-describedby");

  fireEvent.focus(link);
  const tooltip = screen.getByRole("tooltip");
  expect(tooltip).toHaveTextContent("First page");
  expect(tooltip.id).toBeTruthy();
  expect(link).toHaveAttribute("aria-describedby", tooltip.id);
});

test("hover timers open and close profile previews and Escape dismisses them", () => {
  const { link } = renderPreview();
  fireEvent.pointerEnter(link, { pointerType: "mouse" });
  act(() => vi.advanceTimersByTime(200));
  const tooltip = screen.getByRole("tooltip");
  expect(link).toHaveAttribute("aria-describedby", tooltip.id);

  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  expect(link).not.toHaveAttribute("aria-describedby");

  fireEvent.pointerEnter(link, { pointerType: "mouse" });
  act(() => vi.advanceTimersByTime(200));
  fireEvent.pointerLeave(link, { pointerType: "mouse" });
  act(() => vi.advanceTimersByTime(200));
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

test("cancelled touch does not hijack a later keyboard click into opening the touch modal", () => {
  const { link } = renderPreview();
  fireEvent.pointerDown(link, { pointerType: "touch" });
  fireEvent.pointerCancel(link, { pointerType: "touch" });
  fireEvent.click(link);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("non-hover devices expose aria-haspopup and open the touch preview dialog on tap", () => {
  hoverMatches = false;
  const { link } = renderPreview();
  expect(link).toHaveAttribute("aria-haspopup", "dialog");
  fireEvent.click(link);
  expect(screen.getByRole("dialog", { name: "GitHub preview" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Close preview" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
