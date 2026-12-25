import { fireEvent, render } from "@testing-library/react";
import { vi } from "vitest";
import * as demo from "../data/projectDemo";
import ProjectPreview from "./ProjectPreview";

const playback = vi.hoisted(() => ({ time: 0 }));
afterEach(() => {
  playback.time = 0;
  vi.restoreAllMocks();
});

vi.mock("../hooks/useProjectPlayback", () => ({
  default: (ready: boolean) => ({ ref: { current: null }, running: ready, time: playback.time }),
}));

test("finance reuses prepared tabs and skips flight calculations during playback", () => {
  const calculate = vi.spyOn(demo, "moneyFrame");
  const flight = vi.spyOn(demo, "flightFrame");
  const { container, rerender } = render(<ProjectPreview kind="finance" />);
  expect(container.querySelector(".phone-profile-photo")?.getAttribute("href")).toContain("arjun_image-thumb.webp");
  const screen = () => container.querySelector(".phone-demo-screen");
  const friends = screen();
  expect(friends).toHaveAttribute("data-screen", "Friends");
  for (const time of [100, 1000, 4199]) {
    playback.time = time;
    rerender(<ProjectPreview kind="finance" />);
    expect(screen()).toBe(friends);
  }
  playback.time = 4200;
  rerender(<ProjectPreview kind="finance" />);
  const groups = screen();
  expect(groups).toHaveAttribute("data-screen", "Groups");
  playback.time = 5000;
  rerender(<ProjectPreview kind="finance" />);
  expect(screen()).toBe(groups);
  playback.time = 8400;
  rerender(<ProjectPreview kind="finance" />);
  expect(screen()).toHaveAttribute("data-screen", "Activity");
  expect(container.querySelector(".phone-balance")).toHaveTextContent("$1,525");
  expect(flight).not.toHaveBeenCalled();
  expect(calculate).not.toHaveBeenCalled();
});

test.each([0, 1, 2])("readable amounts match the phone and pie on tab %i", tab => {
  playback.time = tab * demo.PHONE_SCREEN_DURATION;
  const { container } = render(<ProjectPreview kind="finance" />);
  const totals = container.querySelector(".finance-summary")!;
  const frame = demo.moneyFrame(playback.time);
  const number = (node: Element) => Number(node.textContent?.replace(/\D/g, ""));
  expect(number(totals.querySelector(".metric-income")!)).toBe(frame.income);
  expect(number(totals.querySelector(".metric-spent")!)).toBe(frame.spent);
  expect(number(totals.querySelector(".metric-saved")!)).toBe(frame.saved);
  expect(totals).toHaveTextContent(demo.PHONE_DEMO_TABS[tab]);
  expect(Array.from(totals.querySelectorAll(".expense-name"), node => node.textContent)).toEqual(frame.pie.map(slice => slice.name));
  expect(Array.from(totals.querySelectorAll(".expense-amount"), number)).toEqual(frame.pie.map(slice => slice.amount));
  expect(totals.querySelector(".spending-pie")).toHaveAttribute("data-mix", frame.pie.map(slice => slice.amount).join(","));
});

test("flight readout stays separate from the moving artwork and includes signed speed", () => {
  playback.time = 9500;
  const { container } = render(<ProjectPreview kind="rocket" image="/pad.webp" />);
  const metrics = container.querySelector<HTMLElement>(".flight-metrics")!;
  expect(container.querySelector(".flight-stage")).not.toContainElement(metrics);
  expect(metrics).toHaveTextContent("Returning to pad");
  expect(metrics.querySelector(".flight-altitude")).toHaveTextContent(/\d m$/);
  expect(metrics.querySelector(".flight-speed")).toHaveTextContent(/^-\d+ m\/s$/);
});

test.each([".flight-backdrop", ".rocket-cutout"])("rocket waits for both images when %s loads first", first => {
  const { container } = render(<ProjectPreview kind="rocket" image="/pad.webp" />);
  const preview = container.querySelector(".project-preview");
  const firstImage = container.querySelector(first)!;
  const secondImage = container.querySelector(first === ".flight-backdrop" ? ".rocket-cutout" : ".flight-backdrop")!;

  expect(preview).toHaveAttribute("data-running", "false");
  fireEvent.load(firstImage);
  fireEvent.load(firstImage);
  fireEvent.error(secondImage);
  expect(preview).toHaveAttribute("data-running", "false");
  fireEvent.load(secondImage);
  expect(preview).toHaveAttribute("data-running", "true");
  fireEvent.error(firstImage);
  expect(preview).toHaveAttribute("data-running", "false");
});

test("rocket does not reuse readiness when the backdrop changes", () => {
  const { container, rerender } = render(<ProjectPreview kind="rocket" image="/first.webp" />);
  fireEvent.load(container.querySelector(".flight-backdrop")!);
  fireEvent.load(container.querySelector(".rocket-cutout")!);
  expect(container.querySelector(".project-preview")).toHaveAttribute("data-running", "true");

  rerender(<ProjectPreview kind="rocket" image="/second.webp" />);
  expect(container.querySelector(".flight-backdrop")).toHaveAttribute("src", "/second.webp");
  expect(container.querySelector(".project-preview")).toHaveAttribute("data-running", "false");
  fireEvent.load(container.querySelector(".rocket-cutout")!);
  expect(container.querySelector(".project-preview")).toHaveAttribute("data-running", "false");
  fireEvent.load(container.querySelector(".flight-backdrop")!);
  expect(container.querySelector(".project-preview")).toHaveAttribute("data-running", "true");
});
