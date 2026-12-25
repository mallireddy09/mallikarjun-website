import { vi } from "vitest";
import type { PropsWithChildren } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { initSkillSphere } from "../helper/sphere";
import { skillMatrix } from "../data/skills";
import Skills from "./Skills";

vi.mock("../helper/sphere", () => ({ initSkillSphere: vi.fn(() => () => {}) }));

vi.mock("./AnimatedSection", () => ({ default: ({ children }: PropsWithChildren) => children }));

test("pipeline tabs open a boxed description without repeating skill chips and support keyboard navigation", () => {
  render(<Skills />);
  expect(screen.queryByRole("tabpanel")).toBeNull();
  fireEvent.click(screen.getByRole("tab", { name: "Ingest" }));
  const ingestPanel = screen.getByRole("tabpanel");
  expect(ingestPanel).toHaveTextContent("Start with the right signal");
  expect(ingestPanel).toHaveTextContent("Bring application events, database changes, and messages");
  expect(ingestPanel.querySelector(".stage-tools, ul")).toBeNull();
  expect(ingestPanel).not.toHaveTextContent(/Kafka|Pub\/Sub|Python/);
  fireEvent.click(screen.getByRole("tab", { name: "Process" }));
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Turn data into something useful");
  expect(screen.getByRole("tabpanel")).not.toHaveTextContent(/Spark|Flink|Airflow|dbt/);
  fireEvent.keyDown(screen.getByRole("tab", { name: "Process" }), { key: "ArrowRight" });
  expect(screen.getByRole("tab", { name: "Store" })).toHaveFocus();
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Give every dataset a home");
  expect(screen.getByRole("tabpanel")).not.toHaveTextContent(/Snowflake|Databricks|OpenSearch/);
  fireEvent.keyDown(screen.getByRole("tab", { name: "Store" }), { key: "End" });
  expect(screen.getByRole("tab", { name: "Observe" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tabpanel")).not.toHaveTextContent(/Grafana|Kibana|Azure Monitor/);
  fireEvent.click(screen.getByRole("button", { name: "Close stage details" }));
  expect(screen.queryByRole("tabpanel")).toBeNull();
  expect(screen.getByRole("tab", { name: "Observe" })).toHaveFocus();
});

test("workflow cards show only stage names, arrows, and original artwork in order", () => {
  render(<Skills />);
  const tabs = screen.getAllByRole("tab");
  expect(tabs.map(tab => tab.querySelector("[data-artwork]")?.getAttribute("data-artwork")))
    .toEqual(["ingest", "process", "database", "observe"]);
  expect(tabs.map(tab => tab.textContent)).toEqual(["Ingest", "Process", "Store", "Observe"]);
  tabs.forEach(tab => {
    expect(tab.querySelector(".stage-summary")).toBeNull();
    expect(tab.querySelector(".stage-arrow svg")).toBeInTheDocument();
  });
});

test("the six main categories and documentation chips are visible without expanding anything", () => {
  const { container } = render(<Skills />);
  const cards = container.querySelectorAll<HTMLElement>(".skill-matrix .skill-category");
  expect(cards).toHaveLength(6);
  expect(container.querySelector("details")).toBeNull();
  expect(screen.queryByText("More skills")).toBeNull();
  expect(screen.getAllByRole("link")).toHaveLength(38);
  for (const removed of ["GenAI", "AI/ML", "GCP Pub/Sub", "CDC", "Event Ingestion", "Cloud Composer", "Step Functions"]) {
    expect(screen.queryByRole("link", { name: removed })).toBeNull();
  }
  const storageLinks = within(cards[3]).getAllByRole("link").map(link => link.textContent);
  expect(storageLinks.slice(-2)).toEqual(["Elasticsearch", "OpenSearch"]);
  cards.forEach((card, index) => {
    const group = skillMatrix[index];
    expect(within(card).getByRole("heading", { name: group.heading })).toBeVisible();
    const links = within(card).getAllByRole("link");
    expect(links).toHaveLength(group.items.length);
    links.forEach((link, itemIndex) => {
      const item = group.items[itemIndex];
      expect(link).toHaveAccessibleName(item.label);
      expect(link).toHaveAttribute("href", item.url);
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      if (item.logo) {
        expect(link.querySelector("img")).toHaveAttribute("src", `${import.meta.env.BASE_URL}images/skills/${item.logo}`);
      } else {
        expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      }
    });
  });
});

test("technology logos are local images and the catalog retains distinct HTTPS destinations", () => {
  const items = skillMatrix.flatMap(group => group.items);
  expect(new Set(items.map(item => item.url)).size).toBe(items.length);
  expect(items).toHaveLength(38);
  for (const { url, logo } of items) {
    expect(new URL(url).protocol).toBe("https:");
    if (!logo) continue;
    expect(logo).toMatch(/^[a-z0-9-]+\.(svg|png)$/);
    const bytes = readFileSync(`public/images/skills/${logo}`);
    if (logo.endsWith(".png")) expect(bytes.toString("ascii", 1, 4)).toBe("PNG");
    else {
      expect(bytes.toString()).toMatch(/<svg\b/);
      expect(bytes.toString()).not.toMatch(/<script|<foreignObject|\bonload=|href="https?:/i);
    }
  }
});

test("a missing logo leaves its named link usable", () => {
  render(<Skills />);
  const link = screen.getByRole("link", { name: "Python" });
  const mark = link.querySelector("img")!;
  fireEvent.error(mark);
  expect(mark).not.toBeVisible();
  expect(link).toHaveAccessibleName("Python");
  expect(link).toHaveAttribute("href", "https://docs.python.org/3/");
});

test("the sphere stays beside the unnumbered Skills heading until unmount", () => {
  const stop = vi.fn();
  vi.mocked(initSkillSphere).mockClear().mockReturnValueOnce(stop);
  const { container, unmount } = render(<Skills />);
  const title = screen.getByRole("heading", { name: "Skills", level: 2 });
  const ball = title.closest(".skills-title")!.querySelector("canvas");
  expect(ball).toBeVisible();
  expect(container.querySelectorAll("canvas")).toHaveLength(1);
  expect(screen.queryByText(/05\s*\/\s*skills/i)).toBeNull();
  expect(initSkillSphere).toHaveBeenCalledOnce();
  expect(stop).not.toHaveBeenCalled();
  unmount();
  expect(stop).toHaveBeenCalledOnce();
});

test("keyboard navigation wraps in both directions and ignores unrelated keys", () => {
  render(<Skills />);
  const tabs = screen.getAllByRole("tab");
  const first = tabs[0], last = tabs[tabs.length - 1];
  fireEvent.keyDown(first, { key: "ArrowLeft" });
  expect(last).toHaveFocus();
  fireEvent.keyDown(last, { key: "Escape" });
  expect(last).toHaveAttribute("aria-selected", "true");
  fireEvent.keyDown(last, { key: "ArrowRight" });
  expect(first).toHaveFocus();
  fireEvent.keyDown(first, { key: "End" });
  expect(last).toHaveFocus();
  fireEvent.keyDown(last, { key: "ArrowLeft" });
  expect(tabs[tabs.length - 2]).toHaveFocus();
  fireEvent.keyDown(tabs[tabs.length - 2], { key: "Home" });
  expect(first).toHaveAttribute("aria-selected", "true");
});

test("reselecting a stage replays only the sheen and preserves its panel and arrow", () => {
  render(<Skills />);
  const tab = screen.getByRole("tab", { name: "Ingest" });
  expect(tab.querySelector(".is-moving")).toBeNull();
  fireEvent.click(tab);
  const panel = screen.getByRole("tabpanel");
  const sheen = tab.querySelector(".stage-sheen");
  const arrow = tab.querySelector(".stage-arrow");
  expect(arrow).toHaveClass("is-moving");
  fireEvent.click(tab);
  expect(tab.querySelector(".stage-sheen")).not.toBe(sheen);
  expect(tab.querySelector(".stage-arrow")).toBe(arrow);
  expect(screen.getByRole("tabpanel")).toBe(panel);
});

test("image-backed stage icons omit unused gradients while drawn icons retain theirs", () => {
  render(<Skills />);
  for (const tab of screen.getAllByRole("tab")) {
    const artwork = tab.querySelector(".pipeline-artwork")!;
    const gradients = artwork.querySelectorAll("linearGradient");
    expect(gradients).toHaveLength(artwork.querySelector("image") ? 0 : 2);
  }
});

test("skills wrapper stays transparent over the page background", () => {
  const { container } = render(<Skills />);
  const root = container.firstElementChild as HTMLElement;
  expect(getComputedStyle(root).backgroundColor).toMatch(/^(?:|transparent|rgba\(0,\s*0,\s*0,\s*0\))$/);
  expect(getComputedStyle(root).backgroundImage).toMatch(/^(?:|none)$/);
  expect(getComputedStyle(root).zIndex).not.toBe("3");
});
