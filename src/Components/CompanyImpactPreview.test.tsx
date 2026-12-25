import { act, fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { companies } from "../data/profile";
import CompanyImpactPreview from "./CompanyImpactPreview";

function mockHover(matches: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
}

beforeEach(() => {
  vi.useFakeTimers();
  mockHover(false);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });

test("keyboard focus on a touch device opens the preview after the focus event has ended", async () => {
  render(<CompanyImpactPreview company={companies.uber} />);
  const trigger = screen.getByRole("button", { name: "Preview Uber" });
  vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue(new DOMRect(20, 240, 90, 48));
  await act(async () => {
    trigger.focus();
    vi.advanceTimersByTime(200);
  });
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  fireEvent.keyDown(document, { key: "Escape" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(trigger).not.toHaveAttribute("aria-describedby");
  expect(trigger).toHaveFocus();
});

test("non-hover keyboard focus describes only the active company and clears on blur", () => {
  render(<>
    <CompanyImpactPreview company={companies.nvidia} />
    <CompanyImpactPreview company={companies.microsoft} />
  </>);
  const [first, second] = screen.getAllByRole("button");
  act(() => first.focus());
  const firstId = screen.getByRole("tooltip").id;
  expect(firstId).toBeTruthy();
  expect(first).toHaveAttribute("aria-describedby", firstId);
  expect(first).toHaveAccessibleDescription(/GPU/);

  act(() => second.focus());
  expect(first).toHaveAttribute("aria-expanded", "false");
  expect(first).not.toHaveAttribute("aria-describedby");
  const secondId = screen.getByRole("tooltip").id;
  expect(secondId).not.toBe(firstId);
  expect(second).toHaveAttribute("aria-describedby", secondId);
  act(() => second.blur());
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

test.each([
  { pointerType: "touch", canHover: false },
  { pointerType: "mouse", canHover: false },
  { pointerType: "touch", canHover: true },
])("$pointerType focus leaves toggling to click when hover is $canHover", ({ pointerType, canHover }) => {
  mockHover(canHover);
  render(<CompanyImpactPreview company={companies.uber} />);
  const trigger = screen.getByRole("button");
  fireEvent.pointerDown(trigger, { pointerType });
  act(() => trigger.focus());
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  fireEvent.click(trigger);
  expect(screen.getByRole("tooltip")).toBeVisible();
  fireEvent.pointerDown(trigger, { pointerType });
  fireEvent.click(trigger);
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

test("cancelled touches do not swallow later keyboard focus, and click-away closes the preview", () => {
  render(<CompanyImpactPreview company={companies.uber} />);
  const trigger = screen.getByRole("button");
  fireEvent.pointerDown(trigger, { pointerType: "touch" });
  fireEvent.pointerCancel(trigger, { pointerType: "touch" });
  act(() => trigger.focus());
  fireEvent.pointerDown(screen.getByRole("tooltip"));
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  fireEvent.pointerDown(document.body);
  expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("hover stays open across the gap to the preview and closes after leaving it", () => {
  mockHover(true);
  render(<CompanyImpactPreview company={companies.uber} />);
  const trigger = screen.getByRole("button");
  fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
  act(() => vi.advanceTimersByTime(180));
  const tooltip = screen.getByRole("tooltip");
  fireEvent.pointerLeave(trigger, { pointerType: "mouse" });
  act(() => vi.advanceTimersByTime(100));
  fireEvent.pointerEnter(tooltip, { pointerType: "mouse" });
  act(() => vi.advanceTimersByTime(200));
  expect(tooltip).toBeVisible();
  fireEvent.pointerLeave(tooltip, { pointerType: "mouse" });
  act(() => vi.advanceTimersByTime(150));
  expect(tooltip).not.toBeInTheDocument();
});

test("companies without preview artwork have no empty trigger", () => {
  render(<CompanyImpactPreview company={companies.gitam} />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText(companies.gitam.name)).toBeVisible();
});

test("impact triggers render logo-only buttons while keeping accessible names and preview titles", () => {
  render(<CompanyImpactPreview company={companies.nvidia} />);
  const trigger = screen.getByRole("button", { name: "Preview NVIDIA" });
  expect(trigger.textContent).toBe("");
  expect(trigger.querySelector("img")).toHaveAttribute("src", companies.nvidia.logo);
  act(() => trigger.focus());
  expect(screen.getByRole("tooltip")).toHaveTextContent("NVIDIA");
});
