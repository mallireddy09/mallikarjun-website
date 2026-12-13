import { vi } from "vitest";
import { scrollToSection } from "./navigation";

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

test("reduced motion overrides smooth scrolling without changing navigation", () => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: true })));
  document.body.innerHTML = '<section id="contact"></section>';
  const target = document.getElementById("contact")!;
  target.scrollIntoView = vi.fn();
  expect(scrollToSection("contact", { behavior: "smooth" })).toBe(true);
  expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "instant", block: "start" });
  expect(window.location.hash).toBe("#contact");
});

test("the site's motion setting stops smooth alignment even when the OS allows motion", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  document.body.innerHTML = '<div data-reduced-motion><section id="about"></section></div>';
  const target = document.getElementById("about")!;
  target.scrollIntoView = vi.fn();
  expect(scrollToSection("about", { updateHash: false })).toBe(true);
  expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "instant", block: "start" });
});

test("section navigation keeps the repository path and query string", () => {
  const state = { idx: 2, key: "current", usr: { source: "resume" } };
  window.history.replaceState(state, "", "/mallireddy09/?ref=shared#home");
  document.body.innerHTML = '<section id="about"></section>';
  const target = document.getElementById("about")!;
  target.scrollIntoView = vi.fn();
  expect(scrollToSection("about")).toBe(true);
  expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
  expect(window.location.pathname + window.location.search + window.location.hash)
    .toBe("/mallireddy09/?ref=shared#about");
  expect(window.history.state).toEqual(state);
});

test.each(["missing", "//evil.example", "javascript:alert(1)", "__proto__", "about%3Cscript%3E"])("unrecognized section %s leaves the current URL intact", (id) => {
  window.history.replaceState(null, "", "/mallireddy09/#home");
  expect(scrollToSection(id)).toBe(false);
  expect(window.location.pathname + window.location.hash).toBe("/mallireddy09/#home");
});

test("a valid section without a target leaves the URL and entry state intact", () => {
  const state = { idx: 1, usr: "resume" };
  window.history.replaceState(state, "", "/?ref=shared#home");
  expect(scrollToSection("about")).toBe(false);
  expect(window.location.search + window.location.hash).toBe("?ref=shared#home");
  expect(window.history.state).toEqual(state);
});

test("route-driven scrolling can leave URL updates to React Router", () => {
  window.history.replaceState(null, "", "/mallireddy09/about");
  document.body.innerHTML = '<section id="about"></section>';
  const target = document.getElementById("about")!;
  target.scrollIntoView = vi.fn();
  expect(scrollToSection("about", { updateHash: false })).toBe(true);
  expect(target.scrollIntoView).toHaveBeenCalledTimes(1);
  expect(window.location.pathname + window.location.hash).toBe("/mallireddy09/about");
});

test("old certification anchors scroll to the plural section and preserve the repository URL", () => {
  window.history.replaceState(null, "", "/mallireddy09/?ref=shared#home");
  document.body.innerHTML = '<section id="certifications"></section>';
  const target = document.getElementById("certifications")!;
  target.scrollIntoView = vi.fn();
  expect(scrollToSection("certification")).toBe(true);
  expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
  expect(window.location.pathname + window.location.search + window.location.hash)
    .toBe("/mallireddy09/?ref=shared#certifications");
});

test("sidebar navigation can jump instantly to a distant section", () => {
  document.body.innerHTML = '<section id="certifications"></section>';
  const target = document.getElementById("certifications")!;
  target.scrollIntoView = vi.fn();
  expect(scrollToSection("certifications", { behavior: "instant" })).toBe(true);
  expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "instant", block: "start" });
  expect(window.location.hash).toBe("#certifications");
});
