import { vi } from "vitest";
import type { PropsWithChildren } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import Skills, { STAGES } from "./Skills";
import { additionalTechnologies, coreExpertise } from "../data/skills";

vi.mock("../helper/sphere", () => ({ initSkillSphere: vi.fn(() => () => {}) }));

vi.mock("./AnimatedSection", () => ({ default: ({ children }: PropsWithChildren) => children }));

test("pipeline tabs change content and support keyboard navigation", () => {
  render(<Skills />);
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Start with the right signal.");
  fireEvent.click(screen.getByRole("tab", { name: "Process" }));
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Turn data into something useful.");
  fireEvent.keyDown(screen.getByRole("tab", { name: "Process" }), { key: "ArrowRight" });
  expect(screen.getByRole("tab", { name: "Store" })).toHaveFocus();
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Give every dataset a home.");
  fireEvent.keyDown(screen.getByRole("tab", { name: "Store" }), { key: "End" });
  expect(screen.getByRole("tab", { name: "Observe" })).toHaveAttribute("aria-selected", "true");
});

const INGEST = "Bring application events, database changes, and messages into a dependable ingestion layer.";

test("the ingestion description appears exactly once on load and after returning to Ingest", () => {
  const { container } = render(<Skills />);
  const count = () => container.textContent!.split(INGEST).length - 1;
  expect(count()).toBe(1);
  expect(screen.getByText(INGEST)).toBeVisible();
  fireEvent.click(screen.getByRole("tab", { name: "Observe" }));
  expect(count()).toBe(0);
  fireEvent.click(screen.getByRole("tab", { name: "Ingest" }));
  expect(count()).toBe(1);
  expect(STAGES.filter(stage => stage.text === INGEST)).toHaveLength(1);
});

test("core expertise is visible without expanding, and secondary tools stay collapsed", () => {
  const { container } = render(<Skills />);
  const core = screen.getByRole("region", { name: "Core Expertise" });
  for (const category of coreExpertise.categories) expect(within(core).getByRole("heading", { name: category.label })).toBeVisible();
  const details = container.querySelector("details")!;
  expect(details.open).toBe(false);
  expect(details.querySelector("summary")).toHaveTextContent(additionalTechnologies.heading);
  const labels = [...coreExpertise.categories, ...additionalTechnologies.categories].flatMap(category => category.items.map(item => item.label));
  expect(new Set(labels).size).toBe(labels.length);
  for (const secondary of ["Jira", "Confluence", "Agile (Scrum)"]) {
    expect(within(core).queryByRole("link", { name: secondary })).not.toBeInTheDocument();
  }
});
