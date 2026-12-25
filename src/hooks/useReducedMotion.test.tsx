import { renderHook } from "@testing-library/react";
import { vi } from "vitest";
import useReducedMotion from "./useReducedMotion";

afterEach(() => vi.unstubAllGlobals());

test.each([false, true])(
  "reflects the OS prefers-reduced-motion media query (%s)",
  system => {
    vi.stubGlobal("matchMedia", () => ({ matches: system, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    const { result } = renderHook(useReducedMotion);
    expect(result.current).toBe(system);
  },
);

test("motion is reduced when the browser cannot report the preference", () => {
  vi.stubGlobal("matchMedia", undefined);
  expect(renderHook(useReducedMotion).result.current).toBe(true);
});
