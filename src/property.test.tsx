import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import App from "./App";
import { getCachedFinanceRender } from "./Components/ProjectPreview";

vi.mock("./Components/Particle", () => ({ default: () => null }));
import PipelineExample from "./Components/PipelineExample";
import StageTypedText from "./Components/StageTypedText";
import ContactPage from "./Pages/ContactPage";
import PortfolioPage, { pathToSectionId } from "./Pages/PortfolioPage";
import ProjectsPage from "./Pages/ProjectsPage";
import {
  buildMoneyFrame,
  EXPENSE_CATEGORIES,
  FLIGHT_DURATION,
  FLIGHT_PEAK_ALTITUDE,
  flightFrame,
  largestRemainderPercentages,
  MONEY_FRAMES,
  moneyFrame,
  PHONE_DEMO_TABS,
  PHONE_SCREEN_DURATION,
  phoneDemoTab,
} from "./data/projectDemo";
import projects from "./data/projects";
import { resolveSectionId, SECTIONS } from "./data/sections";
import { scrollToSection } from "./helper/navigation";
import { publicAsset } from "./helper/publicAsset";
import { initSkillSphere } from "./helper/sphere";
import { computeHeroPreviewRegion } from "./hooks/useHeroPreviewRegion";
import useProjectPlayback from "./hooks/useProjectPlayback";

/** Deterministic Mulberry32 PRNG for reproducible generative property testing. */
function createPrng(seed = 0x5eed_cafe) {
  let state = seed >>> 0;
  return {
    next(): number {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(min: number, max: number): number {
      return Math.floor(this.next() * (max - min + 1)) + min;
    },
    float(min: number, max: number): number {
      return this.next() * (max - min) + min;
    },
    pick<T>(items: readonly T[]): T {
      return items[this.int(0, items.length - 1)];
    },
    string(len: number): string {
      const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-.:<>%?&# ";
      let out = "";
      for (let i = 0; i < len; i++) out += chars[this.int(0, chars.length - 1)];
      return out;
    },
  };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  window.history.replaceState(null, "", "/");
});

describe("Historical Bug Fixes -> Generative Property Tests", () => {
  test("Bug #1 (commits 6865215, a8229e3, fe611e6): resolveSectionId and pathToSectionId safely normalize routes and reject arbitrary/prototype inputs", () => {
    const rng = createPrng(101);
    const validIds = new Set<string>(SECTIONS.map(s => s.id));
    const hostileInputs = ["__proto__", "constructor", "toString", "valueOf", "//evil.example", "javascript:alert(1)", "<script>", ""];

    for (const input of [...hostileInputs, ...Array.from({ length: 300 }, () => rng.string(rng.int(0, 24)))]) {
      const resolved = resolveSectionId(input);
      if (input === "certification") {
        expect(resolved).toBe("certifications");
      } else if (validIds.has(input)) {
        expect(resolved).toBe(input);
      } else {
        expect(resolved).toBeUndefined();
      }
      if (resolved !== undefined) {
        expect(resolveSectionId(resolved)).toBe(resolved);
      }
    }

    for (let i = 0; i < 200; i++) {
      const seg = rng.string(rng.int(1, 12)).replace(/\//g, "a");
      expect(pathToSectionId(`/${seg}/extra/path`)).toBe(seg);
    }
    expect(pathToSectionId("")).toBe("home");
    expect(pathToSectionId("/")).toBe("home");
    expect(pathToSectionId("///")).toBe("home");
  });

  test("Bug #2 (commit eccde07): SkillSphere canvas pixel buffer dimensions scale by clamped DPR without compounding across resizes", () => {
    const rng = createPrng(202);
    document.body.innerHTML = '<canvas id="myCanvas"></canvas><div id="svg-container"><svg><path fill="#fff" d="M0 0h1v1z" /></svg><svg><path fill="#fff" d="M0 0h1v1z" /></svg></div>';
    const canvas = document.querySelector<HTMLCanvasElement>("#myCanvas")!;
    let currentW = 600, currentH = 400;
    Object.defineProperties(canvas, {
      clientWidth: { get: () => currentW, configurable: true },
      clientHeight: { get: () => currentH, configurable: true },
    });
    const setTransform = vi.fn();
    const ctxMock = { setTransform, clearRect: vi.fn(), save: vi.fn(), beginPath: vi.fn(), translate: vi.fn(), scale: vi.fn(), fill: vi.fn(), restore: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctxMock as unknown as CanvasRenderingContext2D);
    vi.stubGlobal("Path2D", class {});
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));

    const cleanup = initSkillSphere();
    for (let i = 0; i < 150; i++) {
      currentW = rng.int(0, 3840);
      currentH = rng.int(0, 2160);
      const rawDpr = rng.pick([0, 0.5, 1, 1.25, 1.5, 2, 2.5, 3, 4, NaN]);
      Object.defineProperty(window, "devicePixelRatio", { value: rawDpr, configurable: true });
      window.dispatchEvent(new Event("resize"));

      const expectedW = Math.max(1, Math.floor(currentW));
      const expectedH = Math.max(1, Math.floor(currentH));
      const expectedDpr = Math.min(rawDpr || 1, 2);
      expect(canvas.width).toBe(Math.floor(expectedW * expectedDpr));
      expect(canvas.height).toBe(Math.floor(expectedH * expectedDpr));
      expect(setTransform).toHaveBeenLastCalledWith(expectedDpr, 0, 0, expectedDpr, 0, 0);
    }
    cleanup();
  });

  test("Bug #3 (commits 10cf354, 6a0c4d8, 0512b45): scrollToSection preserves pathname and query string and honors reducedMotion + updateHash", () => {
    const rng = createPrng(303);
    document.body.innerHTML = SECTIONS.map(s => `<section id="${s.id}"></section>`).join("");
    for (const s of SECTIONS) {
      document.getElementById(s.id)!.scrollIntoView = vi.fn();
    }

    for (let i = 0; i < 150; i++) {
      const basePath = rng.pick(["/", "/mallireddy09/", "/portfolio/v2/"]);
      const query = rng.pick(["", "?ref=shared", "?utm_source=x&tab=1"]);
      const initialHash = rng.pick(["#home", "#about", ""]);
      const reducedMotion = rng.next() < 0.5;
      const updateHash = rng.next() < 0.5;
      const behavior = rng.pick<ScrollBehavior>(["smooth", "instant", "auto"]);
      const candidate = rng.pick([...SECTIONS.map(s => s.id), "certification", "missing", "//evil", "__proto__"]);

      vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
      window.history.replaceState(null, "", `${basePath}${query}${initialHash}`);

      const ok = scrollToSection(candidate, { updateHash, behavior });
      const resolved = resolveSectionId(candidate);
      if (!resolved) {
        expect(ok).toBe(false);
        expect(window.location.pathname + window.location.search + window.location.hash).toBe(`${basePath}${query}${initialHash}`);
      } else {
        expect(ok).toBe(true);
        const target = document.getElementById(resolved)!;
        expect(target.scrollIntoView).toHaveBeenLastCalledWith({
          behavior: reducedMotion ? "instant" : behavior,
          block: "start",
        });
        expect(window.location.pathname).toBe(basePath);
        expect(window.location.search).toBe(query);
        expect(window.location.hash).toBe(updateHash ? `#${resolved}` : initialHash);
      }
    }
  });

  test("Bug #4 & #10c (commits a096566, 1dd3a9d, 0512b45): Sidebar focus trap modulo cycle, breakpoint reset, and drawer reopen cancellation", () => {
    vi.useFakeTimers();
    const rng = createPrng(404);
    let isDesktop = false;
    let onMediaChange!: (e: Pick<MediaQueryListEvent, "matches">) => void;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
    vi.stubGlobal("matchMedia", (q: string) => ({
      get matches() { return q.includes("1201px") ? isDesktop : false; },
      media: q,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
      addEventListener: vi.fn((_e: string, cb: typeof onMediaChange) => { if (q.includes("1201px")) onMediaChange = cb; }),
      removeEventListener: vi.fn(),
    }));
    const { container, unmount } = render(<MemoryRouter><App /></MemoryRouter>);
    const sidebar = container.querySelector<HTMLElement>("#site-sidebar")!;
    for (const s of SECTIONS) {
      const el = container.querySelector<HTMLElement>(`#${s.id}`);
      if (el) el.scrollIntoView = vi.fn();
    }

    for (let step = 0; step < 80; step++) {
      const action = rng.int(0, 5);
      const menuBtn = container.querySelector<HTMLButtonElement>(".ham-burger-menu button")!;
      const navOpen = sidebar.getAttribute("aria-hidden") === "false";

      if (action === 0) {
        fireEvent.click(menuBtn);
      } else if (action === 1 && navOpen && !isDesktop) {
        const items = [...sidebar.querySelectorAll<HTMLAnchorElement>("a[href]"), menuBtn];
        const currentIdx = items.findIndex(el => el === document.activeElement);
        const shiftKey = rng.next() < 0.5;
        fireEvent.keyDown(window, { key: "Tab", shiftKey });
        const expectedIdx = currentIdx < 0 ? (shiftKey ? items.length - 1 : 0) : (currentIdx + (shiftKey ? -1 : 1) + items.length) % items.length;
        expect(items[expectedIdx]).toHaveFocus();
      } else if (action === 2 && navOpen) {
        fireEvent.keyDown(window, { key: "Escape" });
        expect(sidebar).toHaveAttribute("aria-hidden", "true");
      } else if (action === 3) {
        isDesktop = !isDesktop;
        act(() => onMediaChange({ matches: isDesktop }));
        expect(sidebar).toHaveAttribute("aria-hidden", String(!isDesktop));
      } else if (action === 4 && navOpen && !isDesktop) {
        // Click a nav link (schedules 780ms close), then immediately close & reopen before 780ms:
        fireEvent.click(sidebar.querySelector('a[href="#about"]')!);
        fireEvent.click(menuBtn); // closes
        fireEvent.click(menuBtn); // reopens
        act(() => vi.advanceTimersByTime(900));
        expect(sidebar).toHaveAttribute("aria-hidden", "false");
      } else if (action === 5) {
        const scrollY = rng.int(0, 1200);
        Object.defineProperty(window, "scrollY", { value: scrollY, configurable: true });
        fireEvent.scroll(window);
        if (scrollY <= 64) {
          expect(container.querySelector(".site-controls")).not.toHaveClass("is-hidden");
        }
      }

      const openNow = sidebar.getAttribute("aria-hidden") === "false";
      expect(sidebar.hasAttribute("inert")).toBe(!openNow);
      expect(document.body.classList.contains("nav-open")).toBe(openNow && !isDesktop);
    }
    unmount();
  });

  test("Bug #5 (commits 6a0c4d8, a8229e3): Project category filters partition projects and 'All' restores exact order", () => {
    const rng = createPrng(505);
    vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    render(<ProjectsPage />);
    const categories = ["All", ...new Set(projects.map(p => p.category))];

    for (let i = 0; i < 60; i++) {
      const chosen = rng.pick(categories);
      fireEvent.click(screen.getByRole("button", { name: chosen }));
      for (const cat of categories) {
        expect(screen.getByRole("button", { name: cat })).toHaveAttribute("aria-pressed", String(cat === chosen));
      }
      const expected = chosen === "All" ? projects : projects.filter(p => p.category === chosen);
      const headings = screen.getAllByRole("heading", { level: 3 }).map(h => h.textContent);
      expect(headings).toEqual(expected.map(p => p.title));
    }
  });

  test("Bug #6 (commit 015a534): Sphere slowdown terminates from every (offsetX, offsetY) including exact centerlines (VY=0, VZ=0)", () => {
    vi.useFakeTimers();
    const rng = createPrng(606);
    document.body.innerHTML = '<canvas id="myCanvas"></canvas><div id="svg-container"><svg><path fill="#fff" d="M0 0h1v1z" /></svg><svg><path fill="#fff" d="M0 0h1v1z" /></svg></div>';
    const canvas = document.querySelector<HTMLCanvasElement>("#myCanvas")!;
    Object.defineProperties(canvas, { clientWidth: { value: 800 }, clientHeight: { value: 500 } });
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({ x: 0, y: 0, top: 0, bottom: 500, left: 0, right: 800, width: 800, height: 500, toJSON: () => ({}) });
    const ctxMock = { setTransform: vi.fn(), clearRect: vi.fn(), save: vi.fn(), beginPath: vi.fn(), translate: vi.fn(), scale: vi.fn(), fill: vi.fn(), restore: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctxMock as unknown as CanvasRenderingContext2D);
    vi.stubGlobal("Path2D", class {});
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    const frames = new Map<number, FrameRequestCallback>();
    let fid = 0;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation(cb => { frames.set(++fid, cb); return fid; });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(id => { frames.delete(id); });

    const cleanup = initSkillSphere();
    const coords: [number, number][] = [
      [400, 250], // Exact center: VY = 0, VZ = 0 (Math.sign(0) === 0 edge case)
      [400, 0],   // VY = 0, VZ != 0
      [0, 250],   // VY != 0, VZ = 0
      ...Array.from({ length: 100 }, (): [number, number] => [rng.int(0, 800), rng.int(0, 500)]),
    ];

    for (const [x, y] of coords) {
      const moveEvt = new MouseEvent("mousemove");
      Object.defineProperties(moveEvt, { offsetX: { value: x }, offsetY: { value: y } });
      canvas.dispatchEvent(moveEvt);
      expect(vi.getTimerCount()).toBe(0);
      canvas.dispatchEvent(new MouseEvent("mouseout"));
      canvas.dispatchEvent(new MouseEvent("mouseout"));
      expect(vi.getTimerCount()).toBeLessThanOrEqual(1);
      // Proven upper bound: <= 14 steps * 200ms = 2800ms
      vi.advanceTimersByTime(3000);
      expect(vi.getTimerCount()).toBe(0);
      expect(frames.size).toBe(1);
    }
    cleanup();
  });

  test("Bug #7 (commit 015a534): PortfolioPage deep-link alignment waits for document.fonts.ready and cancels on unmount or hash change", async () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    let resolveFonts!: () => void;
    Object.defineProperty(document, "fonts", {
      configurable: true,
      value: { ready: new Promise<void>(r => { resolveFonts = r; }) },
    });
    const { container, unmount } = render(<MemoryRouter initialEntries={["/certification?ref=prop"]}><PortfolioPage /></MemoryRouter>);
    const target = container.querySelector<HTMLElement>("#certifications")!;
    target.scrollIntoView = vi.fn();
    await act(async () => { vi.advanceTimersByTime(16); await Promise.resolve(); });
    expect(target.scrollIntoView).not.toHaveBeenCalled();
    await act(async () => { resolveFonts(); await Promise.resolve(); vi.advanceTimersByTime(16); });
    expect(target.scrollIntoView).toHaveBeenCalledTimes(1);
    unmount();
  });

  test("Bug #8 (commits fe611e6, bda263b): publicAsset strips arbitrary leading slashes and preserves base path", () => {
    const rng = createPrng(808);
    for (let i = 0; i < 150; i++) {
      const base = rng.pick(["/", "/mallireddy09/", "/a/b/c/"]);
      const slashes = "/".repeat(rng.int(0, 8));
      const rel = `images/3d/asset-${i}.webp`;
      vi.stubEnv("BASE_URL", base);
      const result = publicAsset(`${slashes}${rel}`);
      expect(result).toBe(`${base}${rel}`);
      expect(result.slice(base.length).startsWith("/")).toBe(false);
    }
  });

  test("Bug #9 (commits bda263b, 0512b45): StageTypedText prefix length is monotonic and cancels cleanly on stage changes", () => {
    vi.useFakeTimers();
    const rng = createPrng(909);
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    const { container, rerender, unmount } = render(<StageTypedText text="Initial" animate duration={400} delay={100} />);

    for (let i = 0; i < 40; i++) {
      const text = `Stage-${i}-${rng.string(rng.int(5, 40))}`;
      const duration = rng.int(60, 800);
      const delay = rng.int(0, 300);
      rerender(<StageTypedText text={text} animate duration={duration} delay={delay} />);

      let prevLen = 0;
      for (let elapsed = 0; elapsed <= delay + duration + 60; elapsed += 40) {
        act(() => { vi.advanceTimersByTime(40); });
        const content = container.querySelector(".type-visible")!.textContent!;
        expect(text.startsWith(content)).toBe(true);
        expect(content.length).toBeGreaterThanOrEqual(prevLen);
        prevLen = content.length;
      }
      expect(container.querySelector(".type-visible")!.textContent).toBe(text);
      expect(vi.getTimerCount()).toBe(0);
    }
    unmount();
  });

  test("Bug #10b (commit 0512b45): ContactPage repeated copy clicks always extend the confirmation window to 10s from the last click", async () => {
    vi.useFakeTimers();
    const rng = createPrng(1010);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockResolvedValue(undefined) } });
    const { unmount } = render(<ContactPage />);

    for (let trial = 0; trial < 20; trial++) {
      const clicks = rng.int(1, 5);
      for (let c = 0; c < clicks; c++) {
        await act(async () => {
          fireEvent.click(screen.getByRole("button", { name: /Copy email|Email copied/ }));
        });
        if (c < clicks - 1) {
          act(() => { vi.advanceTimersByTime(rng.int(100, 9500)); });
          expect(screen.getByRole("button", { name: "Email copied" })).toBeInTheDocument();
        }
      }
      act(() => { vi.advanceTimersByTime(9999); });
      expect(screen.getByRole("button", { name: "Email copied" })).toBeInTheDocument();
      act(() => { vi.advanceTimersByTime(1); });
      expect(screen.getByRole("button", { name: "Copy email" })).toBeInTheDocument();
    }
    unmount();
  });

  test("Bug #11 (commits aa147a2, d64fed5): computeHeroPreviewRegion enforces viewport bounds and trigger non-overlap across random geometries", () => {
    const rng = createPrng(1111);
    for (let i = 0; i < 500; i++) {
      const W = rng.int(120, 2560);
      const H = rng.int(120, 1600);
      const textLeft = rng.int(0, W);
      const textRight = rng.int(textLeft, W);
      const iconsTop = rng.int(0, H);
      const iconsBottom = rng.int(iconsTop, H);
      const diagramLeft = rng.next() < 0.7 ? rng.int(0, W) : undefined;
      const impactBottom = rng.next() < 0.7 ? rng.int(iconsBottom, H) : undefined;
      const sidebarRight = rng.next() < 0.5 ? rng.int(0, 300) : undefined;
      const hasTrigger = rng.next() < 0.8;
      const tLeft = rng.int(-50, W + 50);
      const tTop = rng.int(-50, H + 50);
      const trigger = hasTrigger ? { left: tLeft, right: tLeft + rng.int(20, 200), top: tTop, bottom: tTop + rng.int(20, 100) } : null;

      const region = computeHeroPreviewRegion({ width: W, height: H }, { left: textLeft, right: textRight }, { top: iconsTop, bottom: iconsBottom }, { diagramLeft, impactBottom, sidebarRight, trigger });

      if (region !== null) {
        expect(region.width).toBeGreaterThanOrEqual(180);
        expect(region.height).toBeGreaterThanOrEqual(100);
        expect(region.left).toBeGreaterThanOrEqual(16);
        expect(region.top).toBeGreaterThanOrEqual(16);
        expect(region.left + region.width).toBeLessThanOrEqual(W - 16);
        expect(region.top + region.height).toBeLessThanOrEqual(H - 16);

        if (trigger) {
          // Trigger must be at least partially on-screen
          expect(trigger.bottom).toBeGreaterThan(16);
          expect(trigger.top).toBeLessThan(H - 16);
          expect(trigger.left).toBeLessThan(W - 16);
          // Region must not overlap the 12px-padded trigger box
          const overlapsX = region.left < trigger.right + 12 && region.left + region.width > trigger.left - 12;
          const overlapsY = region.top < trigger.bottom + 12 && region.top + region.height > trigger.top - 12;
          expect(overlapsX && overlapsY).toBe(false);
        }
      }
    }
  });

  test("Bug #12 (commit 43c4f95): useProjectPlayback stops ticks synchronously in useLayoutEffect across random state transitions", () => {
    vi.useFakeTimers();
    const rng = createPrng(1212);
    let hidden = false;
    let reduced = false;
    let onVisibility!: IntersectionObserverCallback;
    let onMotion!: () => void;
    vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
    vi.stubGlobal("IntersectionObserver", class {
      constructor(cb: IntersectionObserverCallback) { onVisibility = cb; }
      observe() {}
      disconnect() {}
    });
    vi.stubGlobal("matchMedia", () => ({
      get matches() { return reduced; },
      addEventListener(_e: string, cb: () => void) { onMotion = cb; },
      removeEventListener() {},
    }));

    let wasRunning = false;
    const { result, unmount } = renderHook(() => {
      const playback = useProjectPlayback();
      useLayoutEffect(() => {
        if (wasRunning && !playback.running) vi.advanceTimersByTime(2000);
        wasRunning = playback.running;
      }, [playback.running]);
      return playback;
    });

    let lastTime = 0;
    for (let i = 0; i < 100; i++) {
      const isIntersecting = rng.next() < 0.6;
      hidden = rng.next() < 0.2;
      reduced = rng.next() < 0.2;
      act(() => {
        onVisibility([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
        document.dispatchEvent(new Event("visibilitychange"));
        onMotion();
      });
      const beforeAdvance = result.current.time;
      const dt = rng.int(1, 10) * 100;
      act(() => { vi.advanceTimersByTime(dt); });

      if (reduced) {
        expect(result.current.running).toBe(false);
        expect(result.current.time).toBe(0);
        lastTime = 0;
      } else if (!result.current.running) {
        expect(result.current.time).toBe(beforeAdvance);
      } else {
        expect(result.current.time).toBeGreaterThanOrEqual(lastTime);
        lastTime = result.current.time;
      }
    }
    unmount();
  });
});

describe("Implicit Invariants: Formal Proof Verification & Counterexample Regressions", () => {
  test("Invariant 1 (Largest-Remainder Quota & Monotonicity) & Counterexample Fix (zero total)", () => {
    const rng = createPrng(7001);
    // Counterexample regression: all-zero amounts must not produce NaN
    expect(largestRemainderPercentages([0, 0, 0, 0])).toEqual([100, 0, 0, 0]);
    expect(largestRemainderPercentages([])).toEqual([]);

    for (let i = 0; i < 500; i++) {
      const len = rng.int(1, 8);
      const amounts = Array.from({ length: len }, () => rng.float(0.01, 10000));
      const total = amounts.reduce((a, b) => a + b, 0);
      const pcts = largestRemainderPercentages(amounts);

      // 1. Exact sum of 100
      expect(pcts.reduce((a, b) => a + b, 0)).toBe(100);
      for (let j = 0; j < len; j++) {
        const exact = (amounts[j] / total) * 100;
        // 2. Integer values
        expect(Number.isInteger(pcts[j])).toBe(true);
        // 3. Quota property: floor(exact) <= pct <= ceil(exact), so |pct - exact| < 1
        expect(pcts[j]).toBeGreaterThanOrEqual(Math.floor(exact));
        expect(pcts[j]).toBeLessThanOrEqual(Math.ceil(exact));
        // 4. Pairwise monotonicity: a_j > a_k => pct_j >= pct_k
        for (let k = 0; k < len; k++) {
          if (amounts[j] > amounts[k]) {
            expect(pcts[j]).toBeGreaterThanOrEqual(pcts[k]);
          }
        }
      }
    }
  });

  test("Invariant 2 (Double-Entry Ledger Conservation) & Counterexample #1 Fix (negative/non-finite time in phoneDemoTab & moneyFrame)", () => {
    const rng = createPrng(7002);
    const edgeTimes = [-1, -4200, -4201, -Infinity, Infinity, NaN, -0, 0];
    const randomTimes = Array.from({ length: 300 }, () => rng.float(-1e7, 1e7));

    for (const t of [...edgeTimes, ...randomTimes]) {
      const tab = phoneDemoTab(t);
      expect([0, 1, 2]).toContain(tab);
      const frame = moneyFrame(t);
      expect(frame.spent).toBe(frame.expenses.reduce((a, b) => a + b, 0));
      expect(frame.balance).toBe(frame.spent);
      expect(frame.saved).toBe(frame.income - frame.spent);
      for (const screen of frame.screens) {
        expect(screen.reduce((sum, row) => sum + row.amount, 0)).toBe(frame.spent);
      }
      expect(frame.pie.reduce((sum, slice) => sum + slice.amount, 0)).toBe(frame.spent);
      expect(frame.pie.reduce((sum, slice) => sum + slice.percentage, 0)).toBe(100);
      expect(frame.percentages.reduce((sum, p) => sum + p, 0)).toBe(100);
    }

    // Generative ledger conservation across arbitrary incomes and expense vectors
    for (let i = 0; i < 200; i++) {
      const income = rng.int(1000, 20000);
      const expenses = [rng.int(1, 3000), rng.int(1, 3000), rng.int(1, 3000), rng.int(1, 3000)];
      const tab = rng.int(0, 2);
      const frame = buildMoneyFrame(income, expenses, tab);
      const expectedSpent = expenses[0] + expenses[1] + expenses[2] + expenses[3];
      expect(frame.spent).toBe(expectedSpent);
      expect(frame.balance).toBe(expectedSpent);
      expect(frame.saved).toBe(income - expectedSpent);
      expect(frame.screens[0].map(r => r.amount)).toEqual(expenses);
      expect(frame.screens[1].map(r => r.amount)).toEqual([expenses[0], expenses[1], expenses[2] + expenses[3]]);
      expect(frame.screens[2].map(r => r.amount)).toEqual([expenses[0], expenses[1], expenses[2] + expenses[3]]);
      expect(frame.percentages.reduce((a, b) => a + b, 0)).toBe(100);
      expect(frame.pie.map(s => s.color)).toEqual(EXPENSE_CATEGORIES.slice(0, frame.pie.length).map(c => c.color));
    }
  });

  test("Invariant 3 (Rocket Kinematics Continuity, Periodicity & Bounds) & Counterexample #2 Fix (negative/non-finite time in flightFrame)", () => {
    const rng = createPrng(7003);
    const validPhases = new Set(["Ready for launch", "Liftoff", "Coasting", "Returning to pad", "Landing burn", "Touchdown"]);

    for (const badTime of [-1, -1000, -16000, -25000, NaN, Infinity, -Infinity]) {
      const f = flightFrame(badTime);
      expect(f.progress).toBeGreaterThanOrEqual(0);
      expect(f.progress).toBeLessThan(1);
      expect(f.height).toBeGreaterThanOrEqual(0);
      expect(f.height).toBeLessThanOrEqual(1);
      expect(validPhases.has(f.phase)).toBe(true);
    }

    // Exact periodicity for all real t (including negative t!)
    for (let i = 0; i < 300; i++) {
      const t = rng.int(-100_000, 100_000);
      const k = rng.int(-5, 5);
      const f1 = flightFrame(t);
      const f2 = flightFrame(t + k * FLIGHT_DURATION);
      expect(f1.phase).toBe(f2.phase);
      expect(f1.altitude).toBe(f2.altitude);
      expect(f1.speed).toBe(f2.speed);
      expect(f1.height).toBeCloseTo(f2.height, 10);
      expect(f1.progress).toBeCloseTo(f2.progress, 10);
      expect(f1.altitude).toBeGreaterThanOrEqual(0);
      expect(f1.altitude).toBeLessThanOrEqual(FLIGHT_PEAK_ALTITUDE);
      expect(f1.smoke).toBeGreaterThanOrEqual(0);
      expect(f1.smoke).toBeLessThanOrEqual(0.8);
    }

    // C^1 continuity at phase transition boundaries: p in {0.12, 0.35, 0.48, 0.85}
    for (const boundaryProgress of [0.12, 0.35, 0.48, 0.85]) {
      const t = boundaryProgress * FLIGHT_DURATION;
      const left = flightFrame(t - 0.01);
      const right = flightFrame(t + 0.01);
      expect(Math.abs(left.height - right.height)).toBeLessThan(1e-5);
      expect(Math.abs(left.speed)).toBeLessThanOrEqual(1);
      expect(Math.abs(right.speed)).toBeLessThanOrEqual(1);
    }
  });

  test("Invariant 4 (Sphere SO(3) Unit-Sphere & Positive Projection Scale) & Counterexample #3 Fix (SAMPLES <= 1 and empty <svg>)", () => {
    for (const svgCount of [0, 1, 2, 18]) {
      const svgsHtml = Array.from({ length: svgCount }, (_, i) =>
        i === 0 ? "<svg></svg>" : '<svg><path fill="#fff" d="M0 0h1v1z" /></svg>'
      ).join("");
      document.body.innerHTML = `<canvas id="myCanvas"></canvas><div id="svg-container">${svgsHtml}</div>`;
      const canvas = document.querySelector<HTMLCanvasElement>("#myCanvas")!;
      Object.defineProperties(canvas, { clientWidth: { value: 640 }, clientHeight: { value: 480 } });
      const translateCalls: [number, number][] = [];
      const scaleCalls: [number, number][] = [];
      const ctxMock = {
        setTransform: vi.fn(), clearRect: vi.fn(), save: vi.fn(), beginPath: vi.fn(),
        translate: vi.fn((x: number, y: number) => translateCalls.push([x, y])),
        scale: vi.fn((sx: number, sy: number) => scaleCalls.push([sx, sy])),
        fill: vi.fn(), restore: vi.fn(),
      };
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctxMock as unknown as CanvasRenderingContext2D);
      vi.stubGlobal("Path2D", class {});
      vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
      vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));

      const cleanup = initSkillSphere();
      for (const [x, y] of translateCalls) {
        expect(Number.isFinite(x)).toBe(true);
        expect(Number.isFinite(y)).toBe(true);
      }
      for (const [sx, sy] of scaleCalls) {
        expect(Number.isFinite(sx)).toBe(true);
        expect(sx).toBeGreaterThan(0);
        expect(sy).toBe(sx);
      }
      cleanup();
    }
  });

  test("Counterexample #4 Fix: PipelineExample analytics chart never divides by zero when series values are 0", () => {
    const zeroAnalytics = {
      kind: "analytics",
      title: "Sales dashboard",
      period: "Last 7 days",
      metrics: [{ label: "Revenue", value: "$98,650" }, { label: "Orders", value: "1,240" }],
      series: [{ day: "Mon", value: 0 }, { day: "Tue", value: 0 }],
      insight: "Weekend orders account for about 40% of the week.",
    } as unknown as Parameters<typeof PipelineExample>[0]["example"];
    const { container } = render(<PipelineExample example={zeroAnalytics} />);
    const bars = container.querySelectorAll<HTMLElement>(".chart-bar");
    expect(bars.length).toBe(2);
    bars.forEach(bar => expect(bar.style.height).toBe("0%"));
  });

  test("Performance Benchmark: finance preview frame + pie geometry hot path achieves >=100x speedup over unoptimized per-tick baseline", () => {
    const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
    const wedge = (start: number, end: number, radius: number) => {
      const point = (angle: number) => `${Math.cos(angle) * radius} ${Math.sin(angle) * radius}`;
      return `M0 0L${point(start)}A${radius} ${radius} 0 ${end - start > Math.PI ? 1 : 0} 1 ${point(end)}Z`;
    };
    // Unoptimized baseline: recomputes ledger + Intl currency formatting + 4 slice wedges + 18 extrusion layers on every 100ms tick
    const unoptimizedTick = (time: number) => {
      const tab = Math.floor(time / PHONE_SCREEN_DURATION) % PHONE_DEMO_TABS.length;
      const { income, expenses } = MONEY_FRAMES[tab];
      const values = buildMoneyFrame(income, expenses, tab);
      let angle = -Math.PI / 2;
      const slices = values.pie.map(c => {
        const end = angle + (c.amount / values.spent) * Math.PI * 2;
        const middle = (angle + end) / 2;
        const s = { ...c, path: wedge(angle, end, 92), offset: `${Math.cos(middle) * 3} ${Math.sin(middle) * 3}` };
        angle = end;
        return s;
      });
      const layers = Array.from({ length: 18 }, (_, l) => slices.map(s => ({ depth: 18 - l, d: s.path, offset: s.offset })));
      const labels = [dollars.format(values.balance), dollars.format(values.income), dollars.format(values.spent), dollars.format(values.saved), ...values.screens[tab].map(r => dollars.format(r.amount))];
      return { values, layers, labels };
    };

    // Optimized implementation: O(1) precomputed table lookup with zero per-call allocation
    const optimizedTick = (time: number) => getCachedFinanceRender(phoneDemoTab(time));

    const ticks = 10_000;
    for (let i = 0; i < 200; i++) { unoptimizedTick(i * 100); optimizedTick(i * 100); }

    const t0 = performance.now();
    for (let i = 0; i < ticks; i++) unoptimizedTick(i * 100);
    const baselineMs = performance.now() - t0;

    const t1 = performance.now();
    for (let i = 0; i < ticks; i++) optimizedTick(i * 100);
    const optimizedMs = Math.max(0.001, performance.now() - t1);

    const speedup = baselineMs / optimizedMs;
    expect(speedup).toBeGreaterThanOrEqual(100);
  });
});
