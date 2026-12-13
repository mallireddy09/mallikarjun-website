import { vi } from "vitest";
import type { PropsWithChildren } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import Skills from "./Skills";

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
