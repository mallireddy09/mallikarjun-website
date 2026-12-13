import { createGlobalStyle } from "styled-components";
import { publicAsset } from "../helper/publicAsset";
import { DRAWER_MEDIA } from "./media";

const GlobalStyle = createGlobalStyle`
@font-face {
  font-family: "Nunito"; font-weight: 400; font-display: swap;
  src: url("${publicAsset("fonts/nunito-latin-400-normal.woff2")}") format("woff2");
}
@font-face {
  font-family: "Source Code Pro"; font-weight: 400; font-display: swap;
  src: url("${publicAsset("fonts/source-code-pro-latin-400-normal.woff2")}") format("woff2");
}
:root {
  --sidebar-width: 16.3rem;
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-right: env(safe-area-inset-right, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-left: env(safe-area-inset-left, 0px);
  --fixed-chrome: calc(3.75rem + var(--safe-top));
}
.light-theme {
  --primary-color: #0869da; --primary-color-rgb: 8, 105, 218;
  --accent-on-surface: #0958b8;
  --background-dark-color: #f8f9fc; --background-dark-grey: #e8ecf1; --border-color: #d1d5db;
  --background-light-color-2: rgba(8, 105, 218, .16); --white-color: #1a1a2e; --font-light-color: #4a4a68;
  --sidebar-dark-color: #ffffff; --scrollbar-bg-color: #e8ecf1; --scrollbar-thump-color: #b0b8c9;
  --scrollbar-track-color: #e8ecf1; --underlay-text-color: #e3e5eb50;
  --gradient-primary: linear-gradient(135deg, #1559c9 0%, #0871cd 48%, #1559c9 100%);
  --glass-bg: rgba(255, 255, 255, 0.7); --glass-border: rgba(255, 255, 255, 0.3);
}
.dark-theme {
  --primary-color: #4b9cff; --primary-color-rgb: 75, 156, 255;
  --accent-on-surface: #78b8ff;
  --background-dark-color: #0a0a0f; --background-dark-grey: #12121a; --border-color: #1e2235;
  --background-light-color-2: rgba(75, 156, 255, .16); --white-color: #e8e8f0; --font-light-color: #a4acc4;
  --sidebar-dark-color: #08080d; --scrollbar-bg-color: #12121a; --scrollbar-thump-color: #2a2d42;
  --scrollbar-track-color: #12121a; --underlay-text-color: #0e1018;
  --gradient-primary: linear-gradient(135deg, #2474ff 0%, #70c8ff 48%, #2975ef 100%);
  --glass-bg: rgba(10, 10, 15, 0.6); --glass-border: rgba(30, 34, 53, 0.5);
}
html { scroll-behavior: auto; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
* { margin: 0; padding: 0; box-sizing: border-box; list-style: none; text-decoration: none; font-family: 'Nunito', sans-serif; }
html, body { max-width: 100%; }
body {
  overflow-x: clip; background-color: var(--background-dark-color); color: var(--font-light-color);
  font-size: 1.05rem; transition: background-color 0.5s ease, color 0.4s ease;
  -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;
  padding: var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left);
}
body.nav-open { overflow: hidden; touch-action: none; }
@media screen and (max-width: 768px) { body { font-size: 1rem; } }
@media screen and (max-width: 480px) { body { font-size: 0.95rem; } }
body::-webkit-scrollbar { width: 8px; background-color: var(--scrollbar-bg-color); }
body::-webkit-scrollbar-thumb { border-radius: 10px; background-color: var(--scrollbar-thump-color); &:hover { background-color: var(--primary-color); } }
body::-webkit-scrollbar-track { border-radius: 10px; background-color: var(--scrollbar-track-color); }
a { font-family: inherit; color: inherit; font-size: inherit; transition: color 0.3s ease; }
img, video, canvas, svg { max-width: 100%; }
h1, h2 { overflow-wrap: anywhere; }
h1 { font-size: clamp(2rem, 5vw, 4rem); color: var(--white-color); font-weight: 800; letter-spacing: -0.02em; line-height: 1.15; span { font-size: inherit; } }
h2 { font-weight: 700; letter-spacing: -0.01em; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
span { color: var(--primary-color); }
p { line-height: 1.7; }
.reveal { opacity: 0; transform: translateY(16px); transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); will-change: opacity, transform; }
.reveal.visible { opacity: 1; transform: translateY(0); }
.reveal:focus-within { opacity: 1; transform: none; transition: none; }
@media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; transform: none; transition: none; } }
/* MUI mounts dialogs and company previews beside the app root. */
body:has(.App[data-reduced-motion]) {
  transition: none;
  *, *::before, *::after { animation: none !important; transition: none !important; }
  .data-pulse { display: none; }
  .reveal { opacity: 1; transform: none; }
}
.skip-link {
  position: fixed; top: calc(.75rem + var(--safe-top)); left: 1rem; z-index: 30; transform: translateY(calc(-100% - 2rem - var(--safe-top)));
  padding: .85rem 1rem; border-radius: .5rem; background: var(--sidebar-dark-color); color: var(--white-color);
}
.skip-link:focus { transform: none; }
.theme-toggle-btn {
  position: fixed; right: calc(5rem + var(--safe-right)); top: calc(1rem + var(--safe-top));
  width: 3rem; height: 3rem; min-width: 44px; min-height: 44px; border-radius: 50%;
  border: 2px solid var(--border-color); background-color: var(--glass-bg);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); color: var(--white-color);
  cursor: pointer; z-index: 25; display: flex; align-items: center; justify-content: center;
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  -webkit-tap-highlight-color: transparent;
  svg { font-size: 1.3rem; transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
}
.theme-toggle-btn:hover { border-color: var(--primary-color); color: var(--primary-color); transform: scale(1.1) rotate(15deg); box-shadow: 0 4px 20px rgba(var(--primary-color-rgb), 0.3); }
.theme-toggle-btn:active { transform: scale(0.95); }
@media screen and (max-width: 480px) {
  .theme-toggle-btn { width: 2.75rem; height: 2.75rem; min-width: 44px; min-height: 44px; right: calc(4.5rem + var(--safe-right)); top: calc(0.85rem + var(--safe-top)); svg { font-size: 1.15rem; } }
}
.nav-overlay { position: fixed; inset: 0; width: 100%; height: 100%; border: 0; background-color: rgba(0, 0, 0, 0.5); z-index: 19; backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); animation: fadeIn 0.3s ease; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.ham-burger-menu {
  position: fixed; right: calc(1.25rem + var(--safe-right)); top: calc(0.75rem + var(--safe-top));
  display: block; z-index: 25; -webkit-tap-highlight-color: transparent; transition: opacity 0.2s ease, translate 0.2s ease;
  button { width: 44px; height: 44px; }
  svg { font-size: 2rem; color: var(--primary-color); transition: transform 0.3s ease; }
  .mobile-menu-icon { display: none; }
  .desktop-menu-icon { display: block; }
}
.nav-toggle { transform: translateX(0) !important; z-index: 20; }
.site-controls.is-hidden:not(:has(:focus-visible)) .theme-toggle-btn,
.site-controls.is-hidden:not(:has(:focus-visible)) .ham-burger-menu { opacity: 0; pointer-events: none; translate: 0 calc(-100% - 2rem - var(--safe-top)); }
@media (prefers-reduced-motion: reduce) { .site-controls .theme-toggle-btn, .site-controls .ham-burger-menu { transition: none; } }
@media ${DRAWER_MEDIA} { .ham-burger-menu { .mobile-menu-icon { display: block; } .desktop-menu-icon { display: none; } } }
:focus-visible, button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
main :focus-visible { scroll-margin-block-start: calc(var(--fixed-chrome) + .5rem); }
::selection { background-color: rgba(var(--primary-color-rgb), 0.3); color: var(--white-color); }
`;

export default GlobalStyle;
