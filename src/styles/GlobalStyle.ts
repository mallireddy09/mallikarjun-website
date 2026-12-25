import { createGlobalStyle } from "styled-components";
import { publicAsset } from "../helper/publicAsset";

const GlobalStyle = createGlobalStyle`
@font-face {
  font-family: "Nunito"; font-weight: 400; font-display: swap;
  src: url("${publicAsset("fonts/nunito-latin-400-normal.woff2")}") format("woff2");
}
@font-face {
  font-family: "Nunito"; font-weight: 500; font-display: swap;
  src: url("${publicAsset("fonts/nunito-latin-500-normal.woff2")}") format("woff2");
}
@font-face {
  font-family: "Nunito"; font-weight: 600; font-display: swap;
  src: url("${publicAsset("fonts/nunito-latin-600-normal.woff2")}") format("woff2");
}
@font-face {
  font-family: "Nunito"; font-weight: 700; font-display: swap;
  src: url("${publicAsset("fonts/nunito-latin-700-normal.woff2")}") format("woff2");
}
@font-face {
  font-family: "Source Code Pro"; font-weight: 400; font-display: swap;
  src: url("${publicAsset("fonts/source-code-pro-latin-400-normal.woff2")}") format("woff2");
}
@font-face {
  font-family: "Source Code Pro"; font-weight: 500; font-display: swap;
  src: url("${publicAsset("fonts/source-code-pro-latin-500-normal.woff2")}") format("woff2");
}
@font-face {
  font-family: "Source Code Pro"; font-weight: 600; font-display: swap;
  src: url("${publicAsset("fonts/source-code-pro-latin-600-normal.woff2")}") format("woff2");
}
:root {
  --font-sans: "Nunito", sans-serif;
  --font-mono: "Source Code Pro", monospace;
  --sidebar-width: 16.3rem;
  --topbar-height: 4.25rem;
  --content-max-width: 1360px;
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-right: env(safe-area-inset-right, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-left: env(safe-area-inset-left, 0px);
  --fixed-chrome: calc(var(--topbar-height) + var(--safe-top));
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --radius-pill: 9999px;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --surface-overlay: rgba(6, 8, 14, 0.56);
  --surface-thumb: #fdfefe;
  --surface-icon-dark: #0d1117;
  --focus-on-paper: #0869da;
  --preview-gh-bg: #0d1117;
  --preview-gh-bar: #010409;
  --preview-gh-border: #30363d;
  --preview-gh-ink: #e6edf3;
  --preview-gh-muted: #9198a1;
  --preview-gh-accent: #f78166;
  --preview-gh-link: #4499ed;
  --preview-li-bg: #fdfefe;
  --preview-li-border: #d4d1cb;
  --preview-li-ink: #191919;
  --preview-li-muted: #5e6670;
  --preview-li-accent: #0a66c2;
  --preview-x-bg: #0a0c10;
  --preview-x-border: #2f3a44;
  --preview-x-ink: #e7e9ea;
  --preview-x-muted: #8b949e;
  --preview-x-accent: #1d9bf0;
}
.light-theme {
  --surface-canvas: #f8f9fc;
  --surface-raised: #e8ecf1;
  --surface-sidebar: #fdfefe;
  --surface-topbar: rgba(248, 249, 252, 0.94);
  --surface-banner: #e9f1fb;
  --surface-control: rgba(253, 254, 254, 0.88);
  --ink-primary: #1a1a2e;
  --ink-secondary: #4a4a68;
  --ink-muted: #565d75;
  --ink-on-accent: #fdfefe;
  --ink-on-banner: #0f1c2e;
  --border-subtle: #d1d5db;
  --border-strong: #9fb2c9;
  --accent: #0869da;
  --accent-hover: #0657b8;
  --accent-rgb: 8, 105, 218;
  --accent-ink: #0958b8;
  --accent-preview: #0869da;
  --accent-soft: rgba(8, 105, 218, 0.12);
  --surface-accent-tint: #e1eefc;
  --accent-border: rgba(8, 105, 218, 0.42);
  --chart-bar: #6b778d;
  --surface-panel: #eff3f8;
  --surface-selected: #dfeeff;
  --surface-chip: #fdfefe;
  --border-panel: #c2d0de;
  --ink-panel-muted: #4a4a68;
  --status-ok: #186342;
  --status-ok-bg: rgba(24, 99, 66, 0.12);
  --status-live: #166534;
  --shadow-control: 0 2px 8px rgba(15, 23, 42, 0.08);
  --shadow-panel: 0 6px 20px rgba(15, 23, 42, 0.07);
  --shadow-modal: 0 18px 48px rgba(15, 23, 42, 0.18);
  --shadow-sheet: 0 8px 24px rgba(15, 23, 42, 0.12);
  --scrollbar-bg-color: #e8ecf1;
  --scrollbar-thump-color: #b0b8c9;
  --scrollbar-track-color: #e8ecf1;
  --diagram-face-top: #fdfefe;
  --diagram-face-middle: #e3f3ff;
  --diagram-face-bottom: #b4d9fa;
  --diagram-depth-top: #8cbdeb;
  --diagram-depth-bottom: #4b80b9;
  --diagram-label: #12365b;
  --diagram-accent: #0869da;
  --diagram-shadow: rgba(32, 86, 150, 0.2);
  --diagram-rail: #4689cf;
  --diagram-rail-shadow: #b7d1ed;
}
.dark-theme {
  --surface-canvas: #0a0a0f;
  --surface-raised: #12121a;
  --surface-sidebar: #08080d;
  --surface-topbar: rgba(10, 10, 15, 0.92);
  --surface-banner: #12121a;
  --surface-control: rgba(18, 18, 26, 0.88);
  --ink-primary: #e8e8f0;
  --ink-secondary: #a4acc4;
  --ink-muted: #9ca3af;
  --ink-on-accent: #091321;
  --ink-on-banner: #e8e8f0;
  --border-subtle: #1e2235;
  --border-strong: #323a56;
  --accent: #4b9cff;
  --accent-hover: #63acff;
  --accent-rgb: 75, 156, 255;
  --accent-ink: #78b8ff;
  --accent-preview: #60a5fa;
  --accent-soft: rgba(75, 156, 255, 0.14);
  --surface-accent-tint: #152136;
  --accent-border: rgba(75, 156, 255, 0.42);
  --chart-bar: #6b7699;
  --surface-panel: #131926;
  --surface-selected: #1b2840;
  --surface-chip: #0f1522;
  --border-panel: #2b384e;
  --ink-panel-muted: #abb8cd;
  --status-ok: #83e1b1;
  --status-ok-bg: rgba(47, 176, 117, 0.14);
  --status-live: #4ade80;
  --shadow-control: 0 4px 14px rgba(0, 0, 0, 0.28);
  --shadow-panel: 0 10px 28px rgba(0, 0, 0, 0.32);
  --shadow-modal: 0 20px 64px rgba(0, 0, 0, 0.48);
  --shadow-sheet: 0 10px 28px rgba(0, 0, 0, 0.35);
  --scrollbar-bg-color: #12121a;
  --scrollbar-thump-color: #2a2d42;
  --scrollbar-track-color: #12121a;
  --diagram-face-top: #315d89;
  --diagram-face-middle: #163653;
  --diagram-face-bottom: #0b192d;
  --diagram-depth-top: #173f6b;
  --diagram-depth-bottom: #061024;
  --diagram-label: #f0f8ff;
  --diagram-accent: #8cdaff;
  --diagram-shadow: rgba(0, 5, 18, 0.55);
  --diagram-rail: #30689b;
  --diagram-rail-shadow: #081b30;
}
html {
  scroll-behavior: auto;
  -webkit-text-size-adjust: 100%;
  text-size-adjust: 100%;
  scrollbar-color: var(--scrollbar-thump-color) var(--scrollbar-track-color);
  caret-color: var(--accent);
}
* { margin: 0; padding: 0; box-sizing: border-box; list-style: none; text-decoration: none; font-family: var(--font-sans); }
html, body { max-width: 100%; overflow-x: clip; }
body {
  background-color: var(--surface-canvas);
  color: var(--ink-secondary);
  font-size: 1rem;
  transition: background-color 0.3s ease, color 0.3s ease;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  padding: var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left);
}
body.nav-open { overflow: hidden; touch-action: none; }
@media screen and (max-width: 480px) { body { font-size: 0.95rem; } }
body::-webkit-scrollbar { width: 8px; background-color: var(--scrollbar-bg-color); }
body::-webkit-scrollbar-thumb { border-radius: 8px; background-color: var(--scrollbar-thump-color); &:hover { background-color: var(--accent); } }
body::-webkit-scrollbar-track { border-radius: 8px; background-color: var(--scrollbar-track-color); }
a { font-family: inherit; color: inherit; font-size: inherit; transition: color 0.2s var(--ease-out); }
img, video, canvas, svg { max-width: 100%; }
h1, h2 { overflow-wrap: break-word; min-width: 0; text-wrap: balance; }
h1 { font-size: clamp(2.25rem, 4.4vw, 3.75rem); color: var(--ink-primary); font-weight: 700; letter-spacing: -0.025em; line-height: 1.12; span { font-size: inherit; } }
h2 { font-size: clamp(2rem, 3.2vw, 2.75rem); color: var(--ink-primary); font-weight: 700; letter-spacing: -0.02em; line-height: 1.18; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
p { line-height: 1.65; text-wrap: pretty; }
.reveal { opacity: 1; transform: none; }
html.js .reveal { opacity: 0; transform: translateY(16px); transition: opacity 0.45s var(--ease-out), transform 0.45s var(--ease-out); }
html.js .reveal.visible { opacity: 1; transform: translateY(0); }
html.js .reveal:focus-within { opacity: 1; transform: none; transition: none; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; }
  .data-pulse { display: none; }
  html.js .reveal { opacity: 1; transform: none; transition: none; }
}
.skip-link {
  position: fixed; top: calc(0.75rem + var(--safe-top)); left: 1rem; z-index: 30;
  transform: translateY(calc(-100% - 2rem - var(--safe-top)));
  padding: 0.75rem 1rem; border-radius: var(--radius-sm);
  background: var(--surface-sidebar); color: var(--ink-primary); border: 1px solid var(--border-strong);
}
.skip-link:focus { transform: none; }
.theme-toggle-btn {
  position: fixed; right: calc(5rem + var(--safe-right)); top: calc(1rem + var(--safe-top));
  width: 44px; height: 44px; min-width: 44px; min-height: 44px; border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle); background-color: var(--surface-control);
  color: var(--ink-primary); cursor: pointer; z-index: 25;
  display: flex; align-items: center; justify-content: center;
  transition: border-color 0.2s var(--ease-out), color 0.2s var(--ease-out), background-color 0.2s var(--ease-out), opacity 0.2s ease, translate 0.2s ease;
  box-shadow: var(--shadow-control);
  -webkit-tap-highlight-color: transparent;
  svg { width: 20px; height: 20px; }
}
.site-topbar .theme-toggle-btn {
  position: static;
  box-shadow: none;
  background-color: var(--surface-raised);
}
.theme-toggle-btn:hover { border-color: var(--accent-border); color: var(--accent-ink); background-color: var(--surface-raised); }
.theme-toggle-btn:active { transform: scale(0.96); }
@media screen and (max-width: 480px) {
  .theme-toggle-btn { right: calc(4.5rem + var(--safe-right)); top: calc(0.75rem + var(--safe-top)); }
}
.nav-overlay {
  position: fixed; inset: 0; width: 100%; height: 100%; border: 0;
  background-color: var(--surface-overlay); z-index: 19; animation: fadeIn 0.2s ease;
}
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.ham-burger-menu {
  position: fixed; right: calc(1.25rem + var(--safe-right)); top: calc(0.75rem + var(--safe-top));
  display: block; z-index: 25; -webkit-tap-highlight-color: transparent;
  transition: opacity 0.2s ease, translate 0.2s ease;
  button {
    width: 44px; height: 44px; min-width: 44px; min-height: 44px;
    display: inline-flex; align-items: center; justify-content: center;
    border: 1px solid transparent; border-radius: var(--radius-pill);
    background: transparent; color: var(--accent); cursor: pointer;
    transition: background-color 0.2s var(--ease-out), border-color 0.2s var(--ease-out), color 0.2s var(--ease-out);
    &:hover { background-color: var(--accent-soft); border-color: var(--accent-border); }
    &:active { transform: scale(0.96); }
  }
  svg { display: block; width: 24px; height: 24px; }
}
.nav-toggle { transform: translateX(0) !important; z-index: 20; }
.site-controls.is-hidden:not(:has(:focus-visible)) .theme-toggle-btn,
.site-controls.is-hidden:not(:has(:focus-visible)) .ham-burger-menu {
  opacity: 0; pointer-events: none; translate: 0 calc(-100% - 2rem - var(--safe-top));
}
@media (prefers-reduced-motion: reduce) {
  .site-controls .theme-toggle-btn, .site-controls .ham-burger-menu { transition: none; }
  .theme-toggle-btn:active, .ham-burger-menu button:active { transform: none; }
}
:focus-visible, button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
main :focus-visible { scroll-margin-block-start: calc(var(--fixed-chrome) + 0.5rem); }
::selection { background-color: rgba(var(--accent-rgb), 0.28); color: var(--ink-primary); }
`;

export default GlobalStyle;
