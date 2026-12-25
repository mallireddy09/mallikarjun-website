import { act, render } from "@testing-library/react";
import { vi } from "vitest";
import type { PropsWithChildren } from "react";
import { tsParticles, type Engine } from "@tsparticles/engine";
import type { IParticlesProps } from "@tsparticles/react";
import { loadBasic } from "@tsparticles/basic";
import { loadExternalRepulseInteraction } from "@tsparticles/interaction-external-repulse";
import { loadParticlesLinksInteraction } from "@tsparticles/interaction-particles-links";
import { loadEasingQuadPlugin } from "@tsparticles/plugin-easing-quad";
import { loadInteractivityPlugin } from "@tsparticles/plugin-interactivity";
import Particle from "./Particle";

const { provider, particles } = vi.hoisted(() => ({
  provider: vi.fn(({ children }: PropsWithChildren<{ init: (engine: Engine) => Promise<void> }>) => children),
  particles: vi.fn((_props: IParticlesProps) => null),
}));
vi.mock("@tsparticles/react", () => ({ default: particles, ParticlesProvider: provider }));

const mobile = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
const reduced = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
beforeEach(() => {
  vi.clearAllMocks();
  mobile.matches = reduced.matches = false;
  vi.stubGlobal("matchMedia", (query: string) => query.includes("reduced-motion") ? reduced : mobile);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

test("particle registration loads links and repulsion after their interactivity prerequisite", async () => {
  render(<Particle theme="dark-theme" />);
  const register = vi.spyOn(tsParticles.pluginManager, "register").mockResolvedValue(undefined);
  const { init } = provider.mock.calls[0][0];
  await init(tsParticles);
  expect(register).toHaveBeenCalledWith(loadBasic, loadEasingQuadPlugin, loadInteractivityPlugin, loadExternalRepulseInteraction, loadParticlesLinksInteraction);
  register.mockRejectedValueOnce(new Error("registration failed"));
  await expect(init(tsParticles)).rejects.toThrow("registration failed");
});

test("resize, theme and reduced motion update the same background without leaking listeners", () => {
  const { rerender, unmount } = render(<Particle theme="dark-theme" />);
  const options = () => particles.mock.lastCall?.[0].options;
  expect(options()).toMatchObject({
    fpsLimit: 45, fullScreen: { enable: false },
    particles: { move: { enable: true }, links: { enable: true }, number: { value: 50, density: { enable: true, width: 1200, height: 1000 } } },
  });
  mobile.matches = true;
  act(() => mobile.addEventListener.mock.calls[0][1]());
  expect(options()).toMatchObject({ fpsLimit: 30, particles: { links: { distance: 110 } } });
  reduced.matches = true;
  act(() => reduced.addEventListener.mock.calls[0][1]());
  rerender(<Particle theme="light-theme" />);
  expect(options()).toMatchObject({
    particles: { color: { value: "#2770b5" }, move: { enable: false } },
    interactivity: { events: { onHover: { enable: false } } },
  });
  unmount();
  expect(mobile.removeEventListener).toHaveBeenCalled();
  expect(reduced.removeEventListener).toHaveBeenCalled();
});
