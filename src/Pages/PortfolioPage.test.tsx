import { vi } from "vitest";
import { act } from "react";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import googleCloudCertificate from "../img/certification/google_cloud_pde.png";
import googleCloudThumbnail from "../img/certification/google_cloud_pde-thumb.webp?no-inline";
import { additionalCertificates } from "../data/certification";
import { roles } from "../data/experience";
import { ABOUT_PARAGRAPHS, companies, ENGINEERING_PRINCIPLES } from "../data/profile";
import { SECTIONS } from "../data/sections";
import { periodRecency } from "../helper/employmentDates";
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

test("sections render in the recruiter-facing order with one h2 each", () => {
  const { container } = render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  expect([...container.querySelectorAll("section.portfolio-section")].map(section => section.id)).toEqual(SECTIONS.map(({ id }) => id));
  expect(SECTIONS.map(({ id }) => id)).toEqual(["home", "about", "principles", "experience", "skills", "projects", "certifications", "education", "contact"]);
  const headings = screen.getAllByRole("heading", { level: 2 }).map(heading => heading.textContent);
  expect(headings).toEqual(["About Me", "Engineering Principles", "Professional Experience", "Certifications", "Education"]);
});

test("About stays within 100 to 140 words and does not repeat employer names", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const words = ABOUT_PARAGRAPHS.join(" ").split(/\s+/).filter(Boolean);
  expect(words.length).toBeGreaterThanOrEqual(100);
  expect(words.length).toBeLessThanOrEqual(140);
  for (const employer of [/NVIDIA/, /Microsoft(?! Fabric)/, /Home Depot/, /Uber/, /Nineleaps/]) {
    expect(ABOUT_PARAGRAPHS.join(" ")).not.toMatch(employer);
  }
  expect(screen.getByText(ABOUT_PARAGRAPHS[0])).toBeInTheDocument();
});

test("all four engineering principles show their practical concepts", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const principles = within(screen.getByRole("list", { name: "Engineering principles" }));
  expect(principles.getAllByRole("heading", { level: 3 }).map(heading => heading.textContent)).toEqual([
    "01Trust Before Throughput", "02Design for the Bad Day", "03Make the Invisible Visible", "04Keep Complexity Behind the Interface",
  ]);
  expect(principles.getByRole("list", { name: "Design for the Bad Day practices" })).toHaveTextContent(/Idempotency.*Retries.*Backfills.*Failure recovery.*Dead-letter handling/);
  expect(principles.getAllByText("In practice:")).toHaveLength(ENGINEERING_PRINCIPLES.filter(principle => principle.practice).length);
});

test("the four data engineering certifications lead, in priority order, with verified expiry dates only", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const gallery = screen.getByRole("list", { name: "Data engineering certifications" });
  const cards = within(gallery).getAllByRole("listitem");
  expect(cards.map(card => within(card).getByRole("heading").textContent)).toEqual([
    "Professional Data Engineer",
    "Databricks Certified Data Engineer Associate",
    "Microsoft Certified: Fabric Data Engineer Associate",
    "Microsoft Certified: Fabric Analytics Engineer Associate",
  ]);
  const google = within(cards[0]);
  expect(google.getByText("Google Cloud")).toBeInTheDocument();
  expect(google.getByText("Dec 2026")).toHaveAttribute("datetime", "2026-12-04");
  expect(google.getByText("Dec 2028")).toHaveAttribute("datetime", "2028-12-04");
  const artwork = google.getByRole("link", { name: /View certificate: Professional Data Engineer/ });
  expect(artwork).toHaveAttribute("href", googleCloudCertificate);
  expect(artwork).toHaveAttribute("target", "_blank");
  expect(cards[0].querySelector("img")).toHaveAttribute("src", googleCloudThumbnail);
  expect(within(cards[1]).getByText("May 2027")).toHaveAttribute("datetime", "2027-05-07");
  for (const microsoft of cards.slice(2)) expect(microsoft).not.toHaveTextContent(/expires/i);
  expect(gallery).not.toHaveTextContent(/\bactive\b/i);
});

test("additional certifications sit in a compact expandable list and omit unknown issue years", () => {
  const { container } = render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const more = container.querySelector<HTMLDetailsElement>("details.more-certificates")!;
  expect(more.open).toBe(false);
  expect(within(more).getByText(`More certifications (${additionalCertificates.length})`)).toBeInTheDocument();
  const extra = within(within(more).getByRole("list", { name: "Additional certifications", hidden: true }));
  expect(extra.getAllByRole("listitem", { hidden: true })).toHaveLength(additionalCertificates.length);
  for (const { title, issuedOn } of additionalCertificates) {
    const card = extra.getByRole("heading", { name: title, hidden: true }).closest("li")!;
    expect(card.querySelectorAll("time")).toHaveLength(issuedOn ? 1 : 0);
  }
  expect(more).not.toHaveTextContent("Nov 16");
});

test.each([
  ["Databricks Certified Data Engineer Associate", "https://credentials.databricks.com/8ca3ee91-7899-4768-8561-b97f73212f26#acc.KTm4D2PX"],
  ["Microsoft Certified: Fabric Analytics Engineer Associate", "https://learn.microsoft.com/en-us/users/mallikarjunreddy-2285/credentials/4a376e49f70a72db?ref=https%3A%2F%2Fwww.linkedin.com%2F"],
  ["Microsoft Certified: Fabric Data Engineer Associate", "https://learn.microsoft.com/en-us/users/mallikarjunreddyreddy-8205/credentials/9403c3b7fd194e40?ref=https%3A%2F%2Fwww.linkedin.com%2F"],
  ["Python Developer Path", "https://learn.mongodb.com/c/FAQbNALQS6iuMPSkPIic8A"],
])("the %s card opens its direct credential verification URL", (title, href) => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const link = screen.getByRole("link", { name: `Verify credential: ${title} (opens in a new tab)`, hidden: true });
  expect(link).toHaveAttribute("href", href);
  expect(link).toHaveAttribute("target", "_blank");
});

test("experience lists every engagement once, newest first, with month and year dates", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const list = within(screen.getByRole("list", { name: "Professional experience" }));
  const entries = list.getAllByRole("article");
  expect(entries).toHaveLength(roles.length);
  const dates = entries.map(entry => entry.querySelector(".timeline-date")!.textContent);
  expect(dates).toEqual([
    "June 2026 – Present", "May 2026 – June 2026", "April 2026", "January 2026 – April 2026", "March 2025 – December 2025",
    "August 2024 – January 2025", "October 2023 – February 2024", "August 2022 – April 2023", "January 2022 – August 2022",
  ]);
  expect(new Set(dates).size).toBe(dates.length);
  expect(screen.getByRole("list", { name: "Professional experience" })).not.toHaveTextContent(/\b[A-Z][a-z]+ \d{1,2}, \d{4}\b/);
  expect(screen.queryByRole("button", { name: /exact dates/ })).not.toBeInTheDocument();
  const sorted = [...roles].sort((a, b) => {
    const [aEnd, aStart] = periodRecency(a), [bEnd, bStart] = periodRecency(b);
    return bEnd - aEnd || bStart - aStart;
  });
  expect(sorted).toEqual(roles);
});

test("each engagement distinguishes its employer, client, and engagement type", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const entries = within(screen.getByRole("list", { name: "Professional experience" })).getAllByRole("article");
  const facts = entries.map(entry => [...entry.querySelectorAll(".timeline-facts > div")].map(row => row.textContent));
  expect(facts).toEqual([
    ["Employer:NVIDIA"],
    ["Employer:Insight Global LLC", "Client:The Home Depot", "Engagement:Consulting"],
    ["Employer:Randstad Digital LLC", "Client:Microsoft", "Engagement:Consulting"],
    ["Employer:IGATE Solutions LLC", "Client:Microsoft", "Engagement:Consulting"],
    ["Employer:Y Stem and Chess Inc", "Client:Microsoft", "Engagement:Consulting"],
    ["Employer:University at Buffalo", "Engagement:Student employment"],
    ["Employer:University at Buffalo", "Engagement:Student employment"],
    ["Employer:Nineleaps", "Client:Uber", "Engagement:Consulting"],
    ["Employer:Nineleaps", "Client:Tim Hortons", "Engagement:Internship"],
  ]);
  expect(within(entries[0]).getByRole("heading", { level: 3 })).toHaveTextContent("Software Engineer - Data and Observability Platform");
  expect(within(entries[1]).getByRole("link", { name: "The Home Depot" })).toHaveAttribute("href", companies.homeDepot.url);
  expect(entries[0].closest("li")).toHaveAttribute("data-current", "true");
  expect(entries.slice(1).every(entry => !entry.closest("li")!.hasAttribute("data-current"))).toBe(true);
});

test("major engagements carry two to four resume highlights and no highlight repeats", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const highlights = roles.flatMap(role => role.highlights);
  expect(new Set(highlights).size).toBe(highlights.length);
  for (const role of roles.filter(role => role.highlights.length > 0)) {
    expect(role.highlights.length).toBeGreaterThanOrEqual(2);
    expect(role.highlights.length).toBeLessThanOrEqual(4);
  }
  for (const highlight of highlights) expect(screen.getAllByText(highlight)).toHaveLength(1);
});

test("education shows the degree, university link, graduation year, and GPA", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const entries = within(screen.getByRole("list", { name: "Education" })).getAllByRole("article");
  const expected = [
    [companies.buffalo, "Master of Science in Data Sciences & Applications", "Graduated 2025", "GPA 3.86/4.0"],
    [companies.gitam, "Bachelor of Technology in Computer Science and Engineering", "Graduated 2022", "GPA 3.6/4.0"],
  ] as const;
  expect(entries).toHaveLength(expected.length);
  entries.forEach((entry, index) => {
    const [{ name, url, logo }, degree, period, gpa] = expected[index];
    const school = within(entry);
    expect(school.getByRole("link", { name })).toHaveAttribute("href", url);
    expect(entry.closest("li")!.querySelector("img")).toHaveAttribute("src", logo);
    expect(school.getByRole("heading", { name: degree, level: 3 })).toBeInTheDocument();
    expect(school.getByText(period)).toBeInTheDocument();
    expect(school.getByText(gpa)).toBeInTheDocument();
  });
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

test.each(["/?ref=shared#missing", "/?ref=shared#blogs", "/blogs?ref=shared"])("unknown or removed URL %s keeps its URL and does not scroll", async url => {
  const { container } = render(
    <MemoryRouter initialEntries={[url]}>
      <PortfolioPage />
      <CurrentLocation />
    </MemoryRouter>
  );
  await settleScroll();
  expect(screen.getByLabelText("Current location")).toHaveTextContent(url);
  expect(scroll).not.toHaveBeenCalled();
  expect(container.querySelector("#blogs")).toBeNull();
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
