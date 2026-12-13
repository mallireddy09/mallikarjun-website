import { renderHook } from "@testing-library/react";
import { vi } from "vitest";
import useReducedMotion, { MotionPaused } from "./useReducedMotion";

afterEach(() => vi.unstubAllGlobals());

test.each([[false, false], [true, false], [false, true], [true, true]])(
  "OS reduced motion (%s) cannot be overridden by the site switch (%s)",
  (system, manual) => {
    vi.stubGlobal("matchMedia", () => ({ matches: system, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    const { result } = renderHook(useReducedMotion, {
      wrapper: ({ children }) => <MotionPaused value={manual}>{children}</MotionPaused>,
    });
    expect(result.current).toBe(system || manual);
  },
);

test("motion is reduced when the browser cannot report the preference", () => {
  vi.stubGlobal("matchMedia", undefined);
  expect(renderHook(useReducedMotion).result.current).toBe(true);
});
