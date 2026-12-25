import { act } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { createPath, MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import { vi } from "vitest";
import { SectionAlignmentProvider } from "../helper/navigation";
import PortfolioPage from "../Pages/PortfolioPage";
import Navigation from "./Navigation";

vi.mock("../Pages/HomePage", () => ({ default: () => null }));
vi.mock("../Pages/ProjectsPage", () => ({ default: () => null }));
vi.mock("../Pages/ContactPage", () => ({ default: () => null }));
vi.mock("../helper/sphere", () => ({ initSkillSphere: () => () => {} }));

const originalFonts = Object.getOwnPropertyDescriptor(document, "fonts");
const originalScroll = HTMLElement.prototype.scrollIntoView;
const scroll = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  HTMLElement.prototype.scrollIntoView = scroll;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  scroll.mockClear();
  HTMLElement.prototype.scrollIntoView = originalScroll;
  if (originalFonts) Object.defineProperty(document, "fonts", originalFonts);
  else Reflect.deleteProperty(document, "fonts");
});

async function alignRoute() {
  await act(async () => {
    vi.advanceTimersToNextFrame();
    await Promise.resolve();
    vi.advanceTimersToNextFrame();
  });
}

function HistoryControls() {
  const location = useLocation();
  const navigate = useNavigate();
  return <>
    <output aria-label="Router location">{createPath(location)}</output>
    <button onClick={() => void navigate(-1)}>Back</button>
    <button onClick={() => void navigate(1)}>Forward</button>
  </>;
}

test("the navigation brand link renders the original MR vector logo as the sole Home link", () => {
  const { container } = render(<MemoryRouter><Navigation /></MemoryRouter>);
  const link = screen.getByRole("link", { name: "Mallikarjun Reddy home" });
  expect(link).toHaveAttribute("href", "#home");
  expect(link).toHaveAttribute("aria-current", "location");
  expect(screen.queryByRole("link", { name: "Home" })).toBeNull();
  const mark = container.querySelector(".brand-mark-link img");
  expect(mark).toHaveAttribute("width", "44");
  expect(mark).toHaveAttribute("height", "44");
  expect(mark).toHaveAttribute("src", `${import.meta.env.BASE_URL}favicon-mr.svg`);
  expect(mark).toHaveAttribute("alt", "");
  expect(screen.queryByRole("checkbox", { name: "Reduce motion" })).toBeNull();
});

test("only the reacting navigation icon renders its extra SVG clips and mask", () => {
  const { container } = render(<MemoryRouter><Navigation /></MemoryRouter>);
  expect(container.querySelector(".nav-icon mask")).toBeNull();
  const icons = container.querySelectorAll(".nav-icon");
  expect(icons).toHaveLength(6);
  expect(Array.from(icons, icon => [icon.getAttribute("data-icon"), icon.getAttribute("viewBox")])).toEqual([
    ["about", "0 10.8 100 100"],
    ["experience", "-4.5 9.7 100 100"],
    ["skills", "-0.4 4.8 100 100"],
    ["projects", "3.9 4.9 100 100"],
    ["credentials", "-4.1 8.7 100 100"],
    ["contact", "-4.1 -4.9 100 100"],
  ]);
  for (const icon of icons) {
    expect(icon.querySelectorAll("clipPath")).toHaveLength(1);
  }
  const projects = screen.getByRole("link", { name: "Projects" });
  fireEvent.click(projects);
  expect(projects.querySelector("mask")).toBeInTheDocument();
  expect(projects.querySelectorAll("clipPath")).toHaveLength(2);
  const credentials = screen.getByRole("link", { name: "Credentials" });
  fireEvent.click(credentials);
  expect(credentials.querySelector("mask")).toBeInTheDocument();
  expect(credentials.querySelectorAll("clipPath")).toHaveLength(2);
  expect(projects.querySelectorAll("clipPath")).toHaveLength(1);
  act(() => vi.advanceTimersByTime(950));
  expect(credentials.querySelectorAll("clipPath")).toHaveLength(1);
});

test("reduced motion skips icon reactions and closes the drawer immediately", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const close = vi.fn();
  const { container } = render(<MemoryRouter><Navigation isOpen onClose={close} /></MemoryRouter>);
  fireEvent.click(screen.getByRole("link", { name: "Projects" }));
  expect(close).toHaveBeenCalledTimes(1);
  expect(container.querySelector(".nav-icon.is-reacting, .nav-icon mask")).toBeNull();
});

test("an immediate nav jump supersedes pending legacy alignment but back and forward still align", async () => {
  let finishFonts!: () => void;
  Object.defineProperty(document, "fonts", {
    configurable: true,
    value: { ready: new Promise<void>(resolve => { finishFonts = resolve; }) },
  });
  render(<MemoryRouter basename="/portfolio" initialEntries={[
    "/portfolio/?ref=back#credentials",
    "/portfolio/certification?ref=shared",
  ]}>
    <SectionAlignmentProvider><Navigation /><PortfolioPage /></SectionAlignmentProvider>
    <HistoryControls />
  </MemoryRouter>);
  await alignRoute();
  expect(scroll).not.toHaveBeenCalled();

  const projects = screen.getByRole("link", { name: "Projects" });
  fireEvent.click(projects);
  expect(scroll).toHaveBeenCalledExactlyOnceWith({ behavior: "instant", block: "start" });
  expect(scroll.mock.instances[0]).toBe(document.getElementById("projects"));
  expect(projects).toHaveAttribute("aria-current", "location");
  expect(screen.getByLabelText("Router location")).toHaveTextContent("/?ref=shared#projects");

  finishFonts();
  await alignRoute();
  expect(scroll).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  await alignRoute();
  expect(screen.getByLabelText("Router location")).toHaveTextContent("/?ref=back#credentials");
  expect(scroll.mock.instances[1]).toBe(document.getElementById("credentials"));

  fireEvent.click(screen.getByRole("button", { name: "Forward" }));
  await alignRoute();
  expect(screen.getByLabelText("Router location")).toHaveTextContent("/?ref=shared#projects");
  expect(scroll.mock.instances[2]).toBe(document.getElementById("projects"));
  expect(scroll).toHaveBeenCalledTimes(3);
});

test("canonicalizing a legacy path does not realign the same target", async () => {
  render(<MemoryRouter initialEntries={["/certification?ref=shared"]}>
    <PortfolioPage />
    <HistoryControls />
  </MemoryRouter>);

  await alignRoute();
  expect(screen.getByLabelText("Router location")).toHaveTextContent("/?ref=shared#credentials");
  await alignRoute();
  expect(scroll).toHaveBeenCalledExactlyOnceWith({ behavior: "smooth", block: "start" });
  expect(scroll.mock.instances[0]).toBe(document.getElementById("credentials"));
});

test("section detection includes enlarged scroll offsets but not the next section", () => {
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(4000);
  render(<MemoryRouter><Navigation /><section id="home" /><section id="about" style={{ scrollMarginTop: 144 }} /><section id="skills" /></MemoryRouter>);
  vi.spyOn(document.getElementById("about")!, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 144, 600, 400));
  vi.spyOn(document.getElementById("skills")!, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 544, 600, 400));
  act(() => { fireEvent.scroll(window); vi.advanceTimersToNextFrame(); });
  expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "location");
});

test("a clamped Credentials jump stays selected until the reader scrolls again", () => {
  vi.stubGlobal("innerHeight", 1_000);
  vi.stubGlobal("scrollY", 0);
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(3_000);
  render(<MemoryRouter><Navigation /><section id="home" /><section id="credentials" /><section id="contact" /></MemoryRouter>);
  const credentials = screen.getByRole("link", { name: "Credentials" });
  const contact = screen.getByRole("link", { name: "Contact" });
  const updateScroll = () => act(() => {
    fireEvent.scroll(window);
    vi.advanceTimersToNextFrame();
  });

  scroll.mockImplementationOnce(() => { vi.stubGlobal("scrollY", 2_000); });
  fireEvent.click(credentials);
  updateScroll();
  expect(credentials).toHaveAttribute("aria-current", "location");

  vi.stubGlobal("scrollY", 1_990);
  updateScroll();
  expect(contact).toHaveAttribute("aria-current", "location");
});
