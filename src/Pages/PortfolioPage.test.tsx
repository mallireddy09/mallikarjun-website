import { vi } from "vitest";
import { act } from "react";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import googleCloudCertificate from "../img/certification/google_cloud_pde.png";
import { companies } from "../data/profile";
import PortfolioPage from "./PortfolioPage";

vi.mock("./HomePage", () => ({ default: () => <div>Home</div> }));
vi.mock("../Components/Skills", () => ({ default: () => <div>Skills</div> }));
vi.mock("./ProjectsPage", () => ({ default: () => <div>Projects</div> }));
vi.mock("./ContactPage", () => ({ default: () => <div>Contact</div> }));

const originalScroll = HTMLElement.prototype.scrollIntoView;
const scroll = vi.fn();
const originalFonts = Object.getOwnPropertyDescriptor(document, "fonts");

beforeEach(() => {
  vi.useFakeTimers();
  scroll.mockClear();
  HTMLElement.prototype.scrollIntoView = scroll;
});

afterEach(() => {
  vi.useRealTimers();
  HTMLElement.prototype.scrollIntoView = originalScroll;
  if (originalFonts) Object.defineProperty(document, "fonts", originalFonts);
  else Reflect.deleteProperty(document, "fonts");
  window.history.replaceState(null, "", "/");
});

async function settleScroll() {
  await act(async () => {
    vi.advanceTimersByTime(16);
    await Promise.resolve();
    vi.advanceTimersByTime(16);
  });
}

function CurrentLocation() {
  const { pathname, search, hash } = useLocation();
  return <output aria-label="Current location">{pathname + search + hash}</output>;
}

test("the Google Cloud certificate leads the gallery with its artwork and Credly link", () => {
  const { container } = render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const gallery = within(container.querySelector<HTMLElement>("#certifications")!);
  const [firstCard, secondCard] = gallery.getAllByRole("link");

  expect(firstCard).toHaveAccessibleName("Google Cloud Certified: Professional Data Engineer (opens in a new tab)");
  expect(firstCard).toHaveAttribute("href", "https://www.credly.com/badges/e685f75e-fefa-4d3e-80a3-2ff35a80293a/public_url");
  expect(firstCard).toHaveAttribute("target", "_blank");
  expect(firstCard.querySelector("img")).toHaveAttribute("src", googleCloudCertificate);
  expect(secondCard).toHaveAccessibleName("Microsoft Certified: Fabric Data Engineer Associate (opens in a new tab)");
});

test("experience lists each employer once with its original logo and link", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const employers = screen.getByRole("list", { name: "Employers" });
  const expected = [companies.nvidia, companies.homeDepot, companies.microsoft, companies.buffalo, companies.uber, companies.nineleaps];
  const headings = within(employers).getAllByRole("heading", { level: 3 });

  expect(headings.map(heading => heading.textContent)).toEqual(expected.map(company => company.name));
  expected.forEach(({ name, url, logo }) => {
    const link = within(employers).getByRole("link", { name });
    expect(link).toHaveAttribute("href", url);
    expect(link.querySelector("img")).toHaveAttribute("src", logo);
  });
});

test("experience nests repeat employers' roles with dates, notes, and plain-text titles", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const microsoft = within(screen.getByRole("list", { name: "Roles at Microsoft" }));
  expect(microsoft.getAllByRole("heading").map(heading => heading.textContent)).toEqual([
    "Data Engineer II", "Data Engineer", "Machine Learning Engineer Intern",
  ]);
  expect(microsoft.getByText("Apr 8, 2026 - Apr 23, 2026")).toBeInTheDocument();
  expect(microsoft.getByText("Consultant via IGATE Solutions LLC")).toBeInTheDocument();

  const buffalo = within(screen.getByRole("list", { name: "Roles at University at Buffalo" }));
  const buffaloRoles = buffalo.getAllByRole("listitem");
  expect(buffaloRoles).toHaveLength(2);
  const dining = within(buffaloRoles[1]);
  expect(dining.getByRole("heading", { name: "Data Engineer" })).toBeInTheDocument();
  expect(dining.getByText("Student Assistant (Campus Dining & Shops)")).toBeInTheDocument();
  expect(dining.queryByRole("link")).not.toBeInTheDocument();
  expect(dining.getByText("Oct 7, 2023 - Feb 23, 2024")).toBeInTheDocument();

  const employers = within(screen.getByRole("list", { name: "Employers" }));
  expect(employers.getAllByText("Jun 8, 2026 - Present")).toHaveLength(1);
  expect(employers.queryByRole("list", { name: "Roles at NVIDIA" })).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Educational Qualifications" })).toBeInTheDocument();
});

test.each([
  ["/certification?ref=shared", "certifications"],
  ["/?ref=shared#certification", "certifications"],
  ["/certifications?ref=shared", "certifications"],
  ["/experience?ref=shared", "experience"],
  ["/about?ref=shared", "about"],
])("normalizes %s while preserving its query string", async (url, section) => {
  const { container } = render(
    <MemoryRouter initialEntries={[url]}>
      <PortfolioPage />
      <CurrentLocation />
    </MemoryRouter>
  );
  await settleScroll();
  expect(screen.getByLabelText("Current location")).toHaveTextContent(`/?ref=shared#${section}`);
  expect(scroll).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
  expect(scroll.mock.instances[0]).toBe(container.querySelector(`#${section}`));
});

test("an unknown anchor keeps its URL and does not scroll", async () => {
  render(
    <MemoryRouter initialEntries={["/?ref=shared#missing"]}>
      <PortfolioPage />
      <CurrentLocation />
    </MemoryRouter>
  );
  await settleScroll();
  expect(screen.getByLabelText("Current location")).toHaveTextContent("/?ref=shared#missing");
  expect(scroll).not.toHaveBeenCalled();
});

test("deep-link alignment waits for fonts to finish loading", async () => {
  let finishFonts!: () => void;
  Object.defineProperty(document, "fonts", { configurable: true, value: {
    ready: new Promise<void>((resolve) => { finishFonts = resolve; }),
  } });
  render(<MemoryRouter initialEntries={["/#education"]}><PortfolioPage /></MemoryRouter>);
  await settleScroll();
  expect(scroll).not.toHaveBeenCalled();
  await act(async () => { finishFonts(); await Promise.resolve(); vi.advanceTimersByTime(16); });
  expect(scroll.mock.instances[0]).toBe(document.getElementById("education"));
});

test("pending font alignment is cancelled on unmount", async () => {
  let finishFonts!: () => void;
  Object.defineProperty(document, "fonts", { configurable: true, value: {
    ready: new Promise<void>((resolve) => { finishFonts = resolve; }),
  } });
  const { unmount } = render(<MemoryRouter initialEntries={["/#education"]}><PortfolioPage /></MemoryRouter>);
  await settleScroll();
  unmount();
  await act(async () => { finishFonts(); await Promise.resolve(); vi.advanceTimersByTime(16); });
  expect(scroll).not.toHaveBeenCalled();
});

test("pending alignment does not override a newer sidebar anchor", async () => {
  let finishFonts!: () => void;
  Object.defineProperty(document, "fonts", { configurable: true, value: {
    ready: new Promise<void>((resolve) => { finishFonts = resolve; }),
  } });
  render(<MemoryRouter initialEntries={["/#education"]}><PortfolioPage /></MemoryRouter>);
  await settleScroll();
  window.history.replaceState(null, "", "#projects");
  await act(async () => { finishFonts(); await Promise.resolve(); vi.advanceTimersByTime(16); });
  expect(scroll).not.toHaveBeenCalled();
});
