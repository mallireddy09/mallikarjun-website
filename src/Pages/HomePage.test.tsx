import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import HomePage from "./HomePage";
import { HERO_ROLE, PROFILE } from "../data/profile";

let reduced = false;

beforeEach(() => {
  reduced = false;
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() { return query.includes("prefers-reduced-motion") && reduced; },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

test("the hero has one heading and exposes the complete role once", () => {
  const { container } = render(<HomePage />, { wrapper: MemoryRouter });
  const h1 = container.querySelector("h1");
  expect(container.querySelectorAll("h1")).toHaveLength(1);
  expect(h1).toHaveTextContent(PROFILE.name);
  expect(container.querySelector(".scroll-indicator")).toBeNull();
  expect(container.querySelector(".hero-intro :is(h2, h3, h4, h5, h6)")).toBeNull();
  expect(screen.getByText("Data & AI Engineer")).toBeVisible();
  expect(screen.getByText(HERO_ROLE).closest('[aria-hidden="true"]')).toBeNull();
});

test.each([true, false])("the role stays static with reduced motion set to %s", preference => {
  reduced = preference;
  const { container } = render(<HomePage />, { wrapper: MemoryRouter });
  const role = screen.getByText(HERO_ROLE);
  act(() => { vi.advanceTimersByTime(10000); });
  expect(role).toHaveTextContent(HERO_ROLE);
  expect(container.querySelector(".typed-cursor")).toBeNull();
  expect(screen.queryByRole("button", { name: /role ticker/i })).toBeNull();
});

test("the hero social row orders GitHub, LinkedIn, X, and then Resume with its logo and label", () => {
  const { container } = render(<HomePage />, { wrapper: MemoryRouter });
  const socialLinks = Array.from(container.querySelectorAll<HTMLAnchorElement>(".social a"));
  expect(socialLinks.map(link => link.getAttribute("aria-label") ?? link.textContent)).toEqual([
    "GitHub",
    "LinkedIn",
    "X (Twitter)",
    "Resume",
  ]);
  const resume = screen.getByRole("link", { name: "Resume" });
  expect(resume).toHaveAttribute("href", PROFILE.resume);
  expect(resume).toHaveTextContent(/^Resume$/);
  expect(resume.querySelector("img")).toHaveAttribute("src", `${import.meta.env.BASE_URL}images/3d/resume-clear-3d.webp`);
});
