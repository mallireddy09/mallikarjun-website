import { act, fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { companies } from "../data/profile";
import CompanyImpactPreview from "./CompanyImpactPreview";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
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
  expect(trigger).toHaveFocus();
});

test("companies without preview artwork have no empty trigger", () => {
  render(<CompanyImpactPreview company={companies.gitam} />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText(companies.gitam.name)).toBeVisible();
});
