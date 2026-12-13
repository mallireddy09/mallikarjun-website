import { useMemo } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";
import { loadBasic } from "@tsparticles/basic";
import type { Engine } from "@tsparticles/engine";
import { loadExternalRepulseInteraction } from "@tsparticles/interaction-external-repulse";
import { loadParticlesLinksInteraction } from "@tsparticles/interaction-particles-links";
import { loadEasingQuadPlugin } from "@tsparticles/plugin-easing-quad";
import { loadInteractivityPlugin } from "@tsparticles/plugin-interactivity";
import Particles, { ParticlesProvider, type IParticlesProps } from "@tsparticles/react";
import useReducedMotion from "../hooks/useReducedMotion";
import type { Theme, ThemeProps } from "../types/portfolio";

function initParticles(engine: Engine) {
  // The two interactions depend on the interactivity plugin being registered first.
  return engine.pluginManager.register(
    loadBasic, loadEasingQuadPlugin, loadInteractivityPlugin,
    loadExternalRepulseInteraction, loadParticlesLinksInteraction,
  );
}

function getParticleOptions(theme: Theme, prefersReduced: boolean, isMobile: boolean): NonNullable<IParticlesProps["options"]> {
  const isLight = theme === "light-theme";
  const color = isLight ? "#2770b5" : "#accbff";
  return {
    fullScreen: { enable: false },
    fpsLimit: isMobile ? 30 : 45,
    interactivity: {
      detectsOn: "window",
      events: { onClick: { enable: false }, onHover: { enable: !prefersReduced, mode: "repulse" } },
      modes: { repulse: { distance: 130, duration: .5, speed: 1, maxSpeed: 4, factor: 60 } },
    },
    particles: {
      color: { value: color },
      links: { color, distance: isMobile ? 110 : 155, enable: true, opacity: isLight ? .24 : .32, width: .8 },
      move: { direction: "none", enable: !prefersReduced, outModes: { default: "bounce" }, random: false, speed: .45, straight: false },
      number: { density: { enable: true, width: 1200, height: 1000 }, value: prefersReduced ? 32 : isMobile ? 28 : 50 },
      opacity: { value: isLight ? .36 : .42 },
      shape: { type: "circle" },
      size: { value: { min: .8, max: 2 } },
    },
    detectRetina: true,
    resize: { enable: true },
  };
}

export default function Particle({ theme }: ThemeProps) {
  const prefersReduced = useReducedMotion();
  const mobile = useMediaQuery("(max-width: 768px)");
  const options = useMemo(() => getParticleOptions(theme, prefersReduced, mobile), [theme, prefersReduced, mobile]);
  return <ParticlesProvider init={initParticles}><Particles id="tsparticles" options={options} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /></ParticlesProvider>;
}
