import { act, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import HomePage from "./HomePage";
import { HERO_ROLES } from "../data/profile";

let reduced = false;
let preferenceChanged: () => void;
const removeListener = vi.fn();

beforeEach(() => {
  reduced = false;
  removeListener.mockClear();
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() { return query.includes("prefers-reduced-motion") && reduced; },
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: (_event: string, listener: () => void) => {
      if (query.includes("prefers-reduced-motion")) preferenceChanged = listener;
    },
    removeEventListener: removeListener,
  }));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

test("the hero has one heading and exposes all roles without announcing each typed character", () => {
  const { container } = render(<HomePage />, { wrapper: MemoryRouter });
  expect(container.querySelectorAll("h1")).toHaveLength(1);
  expect(container.querySelector(".hero-intro :is(h2, h3, h4, h5, h6)")).toBeNull();
  expect(container.querySelector(".hero-roles .visually-hidden")).toHaveTextContent(HERO_ROLES.join(", "));
  expect(container.querySelector(".typing")?.closest('[aria-hidden="true"]')).not.toBeNull();
});

test("the scroll indicator hides past the hero threshold and returns at the boundary", () => {
  vi.stubGlobal("scrollY", 24);
  const { container } = render(<HomePage />, { wrapper: MemoryRouter });
  const indicator = container.querySelector(".scroll-indicator");
  expect(indicator).not.toHaveClass("is-hidden");
  vi.stubGlobal("scrollY", 25);
  act(() => { window.dispatchEvent(new Event("scroll")); });
  expect(indicator).toHaveClass("is-hidden");
  vi.stubGlobal("scrollY", 24);
  act(() => { window.dispatchEvent(new Event("scroll")); });
  expect(indicator).not.toHaveClass("is-hidden");
});

test("reduced motion renders a complete role without a blinking cursor", () => {
  reduced = true;
  const { container } = render(<HomePage />, { wrapper: MemoryRouter });
  expect(container.querySelector(".typing")).toHaveTextContent(HERO_ROLES[0]);
  expect(container.querySelector(".typed-cursor")).toBeNull();
  act(() => { vi.advanceTimersByTime(10000); });
  expect(container.querySelector(".typing")).toHaveTextContent(HERO_ROLES[0]);
});

test("typing stops and restarts when the motion preference changes", () => {
  const { container, unmount } = render(<HomePage />, { wrapper: MemoryRouter });
  act(() => { vi.advanceTimersByTime(400); });
  expect(container.querySelector(".typed-cursor")).not.toBeNull();
  reduced = true;
  act(() => preferenceChanged());
  expect(container.querySelector(".typing")).toHaveTextContent(HERO_ROLES[0]);
  expect(container.querySelector(".typed-cursor")).toBeNull();
  act(() => { vi.advanceTimersByTime(10000); });
  expect(container.querySelector(".typing")).toHaveTextContent(HERO_ROLES[0]);
  reduced = false;
  act(() => preferenceChanged());
  act(() => { vi.advanceTimersByTime(400); });
  expect(container.querySelector(".typed-cursor")).not.toBeNull();
  unmount();
  expect(removeListener).toHaveBeenCalledWith("change", preferenceChanged);
});
