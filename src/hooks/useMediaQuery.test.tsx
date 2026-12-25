import { act, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import useMediaQuery from "./useMediaQuery";

function Probe({ query, defaultMatches }: { query: string; defaultMatches?: boolean }) {
  const matches = useMediaQuery(query, { defaultMatches });
  return <output>{String(matches)}</output>;
}

afterEach(() => { vi.unstubAllGlobals(); });

test("reads the initial matchMedia state and reacts to change events", () => {
  let matched = false;
  let listener: (() => void) | undefined;
  const removeEventListener = vi.fn();
  vi.stubGlobal("matchMedia", () => ({
    get matches() { return matched; },
    addEventListener: (_event: string, cb: () => void) => { listener = cb; },
    removeEventListener,
  }));

  const { unmount } = render(<Probe query="(max-width: 768px)" />);
  expect(screen.getByRole("status")).toHaveTextContent("false");

  matched = true;
  act(() => { listener?.(); });
  expect(screen.getByRole("status")).toHaveTextContent("true");

  unmount();
  expect(removeEventListener).toHaveBeenCalledWith("change", listener);
});

test("falls back to legacy addListener and defaultMatches when matchMedia is missing", () => {
  let listener: (() => void) | undefined;
  const removeListener = vi.fn();
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addListener: (cb: () => void) => { listener = cb; },
    removeListener,
  }));

  const { unmount } = render(<Probe query="(hover: hover)" />);
  expect(screen.getByRole("status")).toHaveTextContent("true");
  unmount();
  expect(removeListener).toHaveBeenCalledWith(listener);

  vi.stubGlobal("matchMedia", undefined);
  render(<Probe query="(prefers-reduced-motion: reduce)" defaultMatches />);
  expect(screen.getByRole("status")).toHaveTextContent("true");
});
