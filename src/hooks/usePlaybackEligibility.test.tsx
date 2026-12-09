import { act, renderHook } from "@testing-library/react";
import { vi } from "vitest";
import usePlaybackEligibility from "./usePlaybackEligibility";

let visibility!: IntersectionObserverCallback;
let reduced = false;
let preferenceChanged = () => {};
const disconnect = vi.fn();

beforeEach(() => {
  reduced = false;
  disconnect.mockClear();
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: IntersectionObserverCallback) { visibility = callback; }
    observe() {} disconnect() { disconnect(); }
  });
  vi.stubGlobal("matchMedia", () => ({
    get matches() { return reduced; },
    addEventListener: (_: string, listener: () => void) => { preferenceChanged = listener; },
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const setVisible = (isIntersecting: boolean) => act(() => visibility([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver));

test("animation is eligible only while visible, in a visible tab, without reduced motion", () => {
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  const ref = { current: document.body };
  const { result, unmount } = renderHook(() => usePlaybackEligibility(ref));
  expect(result.current.eligible).toBe(false);
  setVisible(true);
  expect(result.current.eligible).toBe(true);

  hidden.mockReturnValue(true);
  act(() => { document.dispatchEvent(new Event("visibilitychange")); });
  expect(result.current.eligible).toBe(false);
  hidden.mockReturnValue(false);
  act(() => { document.dispatchEvent(new Event("visibilitychange")); });
  expect(result.current.eligible).toBe(true);

  reduced = true;
  act(() => preferenceChanged());
  expect(result.current).toEqual({ eligible: false, reducedMotion: true });
  setVisible(false);
  reduced = false;
  act(() => preferenceChanged());
  expect(result.current.eligible).toBe(false);

  unmount();
  expect(disconnect).toHaveBeenCalled();
});
