import { vi } from "vitest";
import { act } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Link, MemoryRouter, useLocation } from "react-router-dom";
import googleCloudCertificate from "../img/certification/google_cloud_pde.png";
import googleCloudThumbnail from "../img/certification/google_cloud_pde-thumb.webp?no-inline";
import { companies } from "../data/profile";
import OrganizationTimeline from "../Components/OrganizationTimeline";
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

test("a new navigation to the portfolio root resets scroll; initial history loads do not", () => {
  const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  render(<MemoryRouter initialEntries={["/resume/"]}><Link to="/">Back to portfolio</Link><PortfolioPage /></MemoryRouter>);
  expect(scrollTo).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("link", { name: "Back to portfolio" }));
  expect(scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0);
});

test("certifications show first 4 issued dates, reveal Google certificates on Show more, and omit Python Developer Path", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  expect(screen.getByRole("heading", { name: "Credentials", level: 2 })).toBeInTheDocument();
  const gallery = screen.getByRole("list", { name: "Certificates" });
  expect(within(gallery).getAllByRole("listitem")).toHaveLength(4);

  fireEvent.click(screen.getByRole("button", { name: "Show more (3)" }));
  const cards = within(gallery).getAllByRole("listitem");
  expect(cards).toHaveLength(7);
  const [google, fabric] = cards.map(card => within(card));

  expect(google.getByRole("heading", { name: "Professional Data Engineer" })).toBeInTheDocument();
  expect(google.getByText("Google Cloud Certified")).toBeInTheDocument();
  expect(google.getByText("Dec 2026")).toHaveAttribute("datetime", "2026-12-04");
  const artwork = google.getByRole("link", { name: /View certificate: Professional Data Engineer/ });
  expect(artwork).toHaveTextContent(/^View certificate$/);
  expect(cards[0].querySelector("img")).toHaveAttribute("src", googleCloudThumbnail);
  expect(google.getByRole("link", { name: /Verify credential/ })).toHaveTextContent(/^Verify credential$/);
  expect(artwork).toHaveAttribute("href", googleCloudCertificate);
  expect(artwork).toHaveAttribute("target", "_blank");
  expect(google.getByRole("link", { name: /Verify credential/ })).toHaveAttribute(
    "href", "https://www.credly.com/badges/e685f75e-fefa-4d3e-80a3-2ff35a80293a/public_url",
  );
  expect(fabric.getByRole("heading", { name: "Fabric Data Engineer Associate" })).toBeInTheDocument();
  expect(fabric.getByText("Jun 2025")).toHaveAttribute("datetime", "2025-06-04");
  const courseraBadges = within(gallery).getAllByText("Nov 2024");
  expect(courseraBadges).toHaveLength(2);
  for (const badge of courseraBadges) expect(badge).toHaveAttribute("datetime", "2024-11-16");
  for (const time of gallery.querySelectorAll("time")) {
    expect(new Date(time.dateTime).toISOString().slice(0, 10)).toBe(time.dateTime);
  }
  expect(within(gallery).getAllByRole("link", { name: /Verify credential/ })).toHaveLength(cards.length);
  expect(cards.every(card => card.querySelectorAll("time").length === 1)).toBe(true);
  expect(gallery).not.toHaveTextContent(/expired|expires|expiration|Python Developer Path/i);
});

test.each([
  ["Data Engineer Associate", "https://credentials.databricks.com/8ca3ee91-7899-4768-8561-b97f73212f26#acc.KTm4D2PX"],
  ["Fabric Analytics Engineer Associate", "https://learn.microsoft.com/en-us/users/mallikarjunreddy-2285/credentials/4a376e49f70a72db?ref=https%3A%2F%2Fwww.linkedin.com%2F"],
  ["Fabric Data Engineer Associate", "https://learn.microsoft.com/en-us/users/mallikarjunreddyreddy-8205/credentials/9403c3b7fd194e40?ref=https%3A%2F%2Fwww.linkedin.com%2F"],
  ["Google Advanced Data Analytics Professional Certificate", "https://www.coursera.org/account/accomplishments/professional-cert/TUFMXDMX0KHC"],
  ["Google Data Analytics Professional Certificate", "https://www.coursera.org/account/accomplishments/professional-cert/YZ8AU1NDBEO3"],
  ["Google AI Professional Certificate", "https://coursera.org/verify/professional-cert/HGEI9QEU0QTD"],
])("the %s card opens its direct credential verification URL", (title, href) => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const showMore = screen.queryByRole("button", { name: /Show more/ });
  if (showMore) fireEvent.click(showMore);
  const gallery = within(screen.getByRole("list", { name: "Certificates" }));
  const link = gallery.getByRole("link", { name: `Verify credential: ${title} (opens in a new tab)` });
  expect(link).toHaveAttribute("href", href);
  expect(link).toHaveAttribute("target", "_blank");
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

function renderExperience() {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  return within(screen.getByRole("list", { name: "Employers" }));
}

test("Experience has one date per single role, one active dot before NVIDIA's date and only two collapsed toggles initially", () => {
  const employers = renderExperience();
  expect(employers.getAllByRole("button", { expanded: false })).toHaveLength(2);
  for (const [name, date] of [
    ["NVIDIA", "Jun 2026 – Present"], ["The Home Depot", "May 2026 – Jun 2026"],
    ["Uber", "Aug 2022 – Apr 2023"], ["Nineleaps", "Jan 2022 – Aug 2022"],
  ]) {
    const group = employers.getByRole("link", { name }).closest("li")!;
    expect(group.querySelectorAll(".timeline-date")).toHaveLength(1);
    expect(within(group).getByText(date)).toBeVisible();
    expect(within(group).queryByRole("button")).toBeNull();
  }
  const nvidia = employers.getByRole("link", { name: "NVIDIA" }).closest("li")!;
  const date = within(nvidia).getByText("Jun 2026 – Present");
  const dot = date.previousElementSibling;
  expect(dot).toHaveClass("timeline-current");
  expect(dot).toHaveAttribute("aria-hidden", "true");
  expect(dot).toBeEmptyDOMElement();
  expect(screen.getByRole("list", { name: "Employers" }).querySelectorAll(".timeline-current")).toHaveLength(1);
  expect(employers.queryByText("Current")).toBeNull();
  expect(employers.queryByText("Present")).toBeNull();
  const title = within(nvidia).getByRole("heading", { name: "Data Engineer" });
  expect(title).toAppearBefore(within(nvidia).getByText("Full-time"));
  expect(employers.queryByText("Currently working")).toBeNull();
  expect(screen.getByRole("list", { name: "Schools" })).toHaveTextContent("Aug 2023 – Jan 2025");
});

test("multi-role employers start collapsed, toggle independently, and show the Buffalo break when expanded", () => {
  const employers = renderExperience();
  const microsoft = employers.getByRole("button", { name: /Roles at Microsoft/ });
  const buffalo = employers.getByRole("button", { name: /Roles at University at Buffalo/ });
  const breakNote = employers.getByText(/^Break/).closest("p")!;
  const dates = ["Apr 2026", "Jan 2026 – Apr 2026", "Mar 2025 – Dec 2025"];
  const hints = /earlier roles|student assistant roles/;

  expect(microsoft).toHaveAttribute("aria-expanded", "false");
  expect(buffalo).toHaveAttribute("aria-expanded", "false");
  expect(microsoft).toHaveAccessibleDescription("Data Engineer II +2 earlier roles");
  expect(buffalo).toHaveAccessibleDescription("Data Engineer 2 student assistant roles");
  expect(employers.getByText("+2 earlier roles")).toBeVisible();
  expect(employers.getByText("2 student assistant roles")).toBeVisible();
  expect(employers.getByText("Mar 2025 – Apr 2026")).toBeVisible();
  expect(employers.getByText("Oct 2023 – Jan 2025")).toBeVisible();
  expect(employers.getByRole("heading", { name: "Data Engineer II" })).toBeVisible();
  for (const date of dates) expect(employers.getByText(date)).not.toBeVisible();
  expect(breakNote).not.toBeVisible();

  fireEvent.click(microsoft);
  expect(microsoft).toHaveAttribute("aria-expanded", "true");
  expect(microsoft).not.toHaveAttribute("aria-describedby");
  expect(employers.queryByText("+2 earlier roles")).toBeNull();
  expect(employers.getByText("2 student assistant roles")).toBeVisible();
  for (const date of dates) expect(employers.getByText(date)).toBeVisible();
  expect(breakNote).not.toBeVisible();

  fireEvent.click(buffalo);
  expect(buffalo).toHaveAttribute("aria-expanded", "true");
  expect(buffalo).not.toHaveAttribute("aria-describedby");
  expect(employers.queryByText(hints)).toBeNull();
  expect(breakNote).toBeVisible();
  expect(breakNote).toHaveTextContent("Break between roles: Feb 2024 – Aug 2024");
  expect(breakNote.querySelector("svg")).toBeInTheDocument();
  expect(employers.getByText("Aug 2024 – Jan 2025")).toAppearBefore(breakNote);
  expect(employers.getByText("Student Assistant State Employee")).toAppearBefore(breakNote);
  expect(breakNote).toAppearBefore(employers.getByText("Oct 2023 – Feb 2024"));

  fireEvent.click(microsoft);
  expect(microsoft).toHaveAttribute("aria-expanded", "false");
  expect(employers.getByText("+2 earlier roles")).toBeVisible();
  for (const date of dates) expect(employers.getByText(date)).not.toBeVisible();
  expect(breakNote).toBeVisible();

  fireEvent.click(buffalo);
  expect(buffalo).toHaveAttribute("aria-expanded", "false");
  expect(employers.getByText("2 student assistant roles")).toBeVisible();
  expect(breakNote).not.toBeVisible();
});

test("a two-position promotion starts collapsed with the newest title and a singular earlier role", () => {
  render(<OrganizationTimeline compact title="Experience" listLabel="Employers" groups={[{
    organization: companies.microsoft,
    period: "2024 – 2026",
    details: [{ title: "Lead", period: "2026" }, { title: "Engineer", period: "2024 – 2025" }],
  }]} />);
  const toggle = screen.getByRole("button");
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(toggle).toHaveAccessibleDescription("Lead +1 earlier role");
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(toggle).not.toHaveAttribute("aria-describedby");
});

test("expanded roles keep their titles, month ranges, and consultant notes together", () => {
  const employers = renderExperience();
  fireEvent.click(employers.getByRole("button", { name: /Roles at Microsoft/ }));
  fireEvent.click(employers.getByRole("button", { name: /Roles at University at Buffalo/ }));

  const microsoft = within(screen.getByRole("list", { name: "Roles at Microsoft" }));
  expect(microsoft.getAllByRole("heading").map(heading => heading.textContent)).toEqual([
    "Data Engineer II", "Data Engineer", "Machine Learning Engineer Intern",
  ]);
  expect(microsoft.getByText("Apr 2026")).toBeVisible();
  for (const consultant of ["Randstad Digital LLC", "IGATE Solutions LLC", "Y STEM and Chess Inc"]) {
    expect(microsoft.getByText(`Consultant via ${consultant}`)).toBeInTheDocument();
  }

  const buffalo = within(screen.getByRole("list", { name: "Roles at University at Buffalo" }));
  const buffaloRoles = buffalo.getAllByRole("listitem");
  expect(buffaloRoles).toHaveLength(2);
  const dining = within(buffaloRoles[1]);
  expect(dining.getByRole("heading", { name: "Data Engineer" })).toBeInTheDocument();
  expect(dining.getByText("Student Assistant (Campus Dining & Shops)")).toBeInTheDocument();
  expect(dining.queryByRole("link")).not.toBeInTheDocument();
  expect(dining.getByText("Oct 2023 – Feb 2024")).toBeVisible();

  expect(employers.getAllByRole("button").map(button => button.textContent)).toEqual([
    "Mar 2025 – Apr 2026", "Oct 2023 – Jan 2025",
  ]);
  expect(employers.queryByText("Software Engineer · Data & Observability Platform")).not.toBeInTheDocument();
  expect(employers.queryByText(/separate periods/)).not.toBeInTheDocument();
  expect(employers.queryByRole("list", { name: "Roles at NVIDIA" })).not.toBeInTheDocument();
});

test("education renders inside Credentials and preserves its degrees, dates, GPAs, and school links", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  expect(screen.getByRole("heading", { name: "Education", level: 3 })).toBeInTheDocument();
  const schools = within(screen.getByRole("list", { name: "Schools" }));
  const expected = [
    [companies.buffalo, "Master of Science in Data Science", "Aug 2023 – Jan 2025", "GPA 3.86/4.0"],
    [companies.gitam, "Bachelor of Technology in Computer Science and Engineering", "Jun 2018 – Apr 2022", "GPA 3.6/4.0"],
  ] as const;
  const entries = schools.getAllByRole("listitem");
  expect(entries).toHaveLength(expected.length);

  entries.forEach((entry, index) => {
    const [{ name, url, logo }, degree, period, gpa] = expected[index];
    const school = within(entry);
    const link = school.getByRole("link", { name });
    expect(link).toHaveAttribute("href", url);
    expect(link.querySelector("img")).toHaveAttribute("src", logo);
    expect(school.getByRole("heading", { name: degree, level: 5 })).toBeInTheDocument();
    expect(school.getByText(period)).toBeInTheDocument();
    expect(school.getByText(gpa)).toBeInTheDocument();
  });
});

test.each([
  ["/certification?ref=shared", "credentials"],
  ["/?ref=shared#certification", "credentials"],
  ["/certifications?ref=shared", "credentials"],
  ["/education?ref=shared", "credentials"],
  ["/?ref=shared#education", "credentials"],
  ["/credentials?ref=shared", "credentials"],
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
  render(<MemoryRouter initialEntries={["/#credentials"]}><PortfolioPage /></MemoryRouter>);
  await settleScroll();
  expect(scroll).not.toHaveBeenCalled();
  await act(async () => { finishFonts(); await Promise.resolve(); vi.advanceTimersByTime(16); });
  expect(scroll.mock.instances[0]).toBe(document.getElementById("credentials"));
});

test("pending font alignment is cancelled on unmount", async () => {
  let finishFonts!: () => void;
  Object.defineProperty(document, "fonts", { configurable: true, value: {
    ready: new Promise<void>((resolve) => { finishFonts = resolve; }),
  } });
  const { unmount } = render(<MemoryRouter initialEntries={["/#credentials"]}><PortfolioPage /></MemoryRouter>);
  await settleScroll();
  unmount();
  await act(async () => { finishFonts(); await Promise.resolve(); vi.advanceTimersByTime(16); });
  expect(scroll).not.toHaveBeenCalled();
});

test("pending alignment does not override a newer navigation anchor", async () => {
  let finishFonts!: () => void;
  Object.defineProperty(document, "fonts", { configurable: true, value: {
    ready: new Promise<void>((resolve) => { finishFonts = resolve; }),
  } });
  render(<MemoryRouter initialEntries={["/#credentials"]}><PortfolioPage /></MemoryRouter>);
  await settleScroll();
  window.history.replaceState(null, "", "#projects");
  await act(async () => { finishFonts(); await Promise.resolve(); vi.advanceTimersByTime(16); });
  expect(scroll).not.toHaveBeenCalled();
});
