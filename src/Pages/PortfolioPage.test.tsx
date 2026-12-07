import { vi } from "vitest";
import { act } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import googleCloudCertificate from "../img/certification/google_cloud_pde.png";
import googleCloudThumbnail from "../img/certification/google_cloud_pde-thumb.webp?no-inline";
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

test("certifications show issued dates only and lead with the Google Cloud certificate", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const gallery = screen.getByRole("list", { name: "Certificates" });
  const cards = within(gallery).getAllByRole("listitem");
  const [google, fabric] = cards.map(card => within(card));

  expect(google.getByRole("heading", { name: "Professional Data Engineer" })).toBeInTheDocument();
  expect(google.getByText("Google Cloud Certified")).toBeInTheDocument();
  expect(google.getByText("Dec 2026")).toHaveAttribute("datetime", "2026-12-04");
  const artwork = google.getByRole("link", { name: /View certificate: Professional Data Engineer/ });
  expect(artwork).toHaveAttribute("href", googleCloudCertificate);
  expect(artwork).toHaveAttribute("target", "_blank");
  expect(cards[0].querySelector("img")).toHaveAttribute("src", googleCloudThumbnail);
  expect(google.getByRole("link", { name: /Verify credential/ })).toHaveAttribute(
    "href", "https://www.credly.com/badges/e685f75e-fefa-4d3e-80a3-2ff35a80293a/public_url",
  );
  expect(fabric.getByRole("heading", { name: "Fabric Data Engineer Associate" })).toBeInTheDocument();
  expect(fabric.getByText("Jun 2025")).toHaveAttribute("datetime", "2025-06-04");
  expect(within(gallery).getAllByText("Nov 16")).toHaveLength(2);
  expect(within(gallery).getAllByRole("link", { name: /Verify credential/ })).toHaveLength(cards.length);
  expect(cards.every(card => card.querySelectorAll("time").length === 1)).toBe(true);
  expect(gallery).not.toHaveTextContent(/expired|expires|expiration/i);
});

test.each([
  ["Data Engineer Associate", "https://credentials.databricks.com/8ca3ee91-7899-4768-8561-b97f73212f26#acc.KTm4D2PX"],
  ["Fabric Analytics Engineer Associate", "https://learn.microsoft.com/en-us/users/mallikarjunreddy-2285/credentials/4a376e49f70a72db?ref=https%3A%2F%2Fwww.linkedin.com%2F"],
  ["Fabric Data Engineer Associate", "https://learn.microsoft.com/en-us/users/mallikarjunreddyreddy-8205/credentials/9403c3b7fd194e40?ref=https%3A%2F%2Fwww.linkedin.com%2F"],
  ["Python Developer Path", "https://learn.mongodb.com/c/FAQbNALQS6iuMPSkPIic8A"],
])("the %s card opens its direct credential verification URL", (title, href) => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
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

test("experience keeps role titles and consultant notes visible without individual dates", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const microsoft = within(screen.getByRole("list", { name: "Roles at Microsoft" }));
  expect(microsoft.getAllByRole("heading").map(heading => heading.textContent)).toEqual([
    "Data Engineer II", "Data Engineer", "Machine Learning Engineer Intern",
  ]);
  expect(microsoft.queryByText("Apr 8, 2026 – Apr 23, 2026")).not.toBeInTheDocument();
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
  expect(dining.queryByText("Oct 7, 2023 – Feb 23, 2024")).not.toBeInTheDocument();

  const employers = within(screen.getByRole("list", { name: "Employers" }));
  expect(employers.getAllByText("Currently working")).toHaveLength(1);
  expect(employers.queryByText("Software Engineer · Data & Observability Platform")).not.toBeInTheDocument();
  expect(employers.queryByText(/separate periods/)).not.toBeInTheDocument();
  expect(employers.queryByRole("list", { name: "Roles at NVIDIA" })).not.toBeInTheDocument();
});

test("each employer reveals its exact dates and any enabled break notes", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  const employers = within(screen.getByRole("list", { name: "Employers" }));
  const expected = [
    ["NVIDIA", "Jun 2026 – Present", ["Jun 8, 2026 – Present"]],
    ["The Home Depot", "May 2026 – Jun 2026", ["May 4, 2026 – Jun 5, 2026"]],
    ["Microsoft", "Mar 2025 – Apr 2026", ["Apr 8, 2026 – Apr 23, 2026", "Jan 2, 2026 – Apr 7, 2026", "Mar 3, 2025 – Dec 31, 2025"]],
    ["University at Buffalo", "Oct 2023 – Jan 2025", ["Aug 26, 2024 – Jan 15, 2025", "Oct 7, 2023 – Feb 23, 2024"], "Feb 24, 2024 – Aug 25, 2024"],
    ["Uber", "Aug 2022 – Apr 2023", ["Aug 17, 2022 – Apr 3, 2023"]],
    ["Nineleaps", "Jan 2022 – Aug 2022", ["Jan 17, 2022 – Aug 16, 2022"]],
  ] as const;
  expect(employers.getAllByRole("button").map(button => button.textContent)).toEqual(expected.map(([, range]) => range));

  for (const [name, range, dates, gap] of expected) {
    const trigger = employers.getByRole("button", { name: `${range}: exact dates for ${name}` });
    const gapText = `Break between roles: ${gap}`;
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    for (const date of dates) expect(employers.queryByText(date)).not.toBeInTheDocument();
    if (gap) expect(employers.queryByText(gapText)).not.toBeInTheDocument();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    for (const date of dates) expect(employers.getByText(date)).toBeVisible();
    if (gap) expect(employers.getByText(gapText)).toBeVisible();
    else expect(employers.queryByText(/^Breaks? between roles:/)).not.toBeInTheDocument();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    for (const date of dates) expect(employers.queryByText(date)).not.toBeInTheDocument();
  }
});

test("education uses the school timeline and preserves its degrees, dates, GPAs, and school links", () => {
  render(<MemoryRouter><PortfolioPage /></MemoryRouter>);
  expect(screen.getByRole("heading", { name: "Education", level: 2 })).toBeInTheDocument();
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
    expect(school.getByRole("heading", { name: degree, level: 4 })).toBeInTheDocument();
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
