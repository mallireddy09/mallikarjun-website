# Mallikarjun Reddy — Portfolio

Personal portfolio for Mallikarjun Reddy Reddy, Data Engineer (Distributed Systems, Cloud Data Platforms, Applied AI/ML). The site covers professional experience, engineering principles, technical expertise, projects, certifications, and education.

**Live site:** [mallireddy09.github.io/mallireddy09/](https://mallireddy09.github.io/mallireddy09/)

**Source repository:** [mallireddy09/mallikarjun-website](https://github.com/mallireddy09/mallikarjun-website) · **Source branch:** `main`

## Features

- One continuous portfolio page with instant sidebar navigation and content that reveals on scroll
- Sidebar open by default beside desktop content, with a three-dot toggle; phones/tablets start closed with a hamburger toggle. While the drawer is open the page behind it is inert, and choosing a section moves focus to it.
- Light and dark themes and a particle background; the particle engine and the résumé viewer load as separate chunks
- A hero with the name, the headline *Data Engineer | Distributed Systems | Cloud Data Platforms | Applied AI/ML*, **Explore My Work** and **Download Résumé** actions, profile and email links, a live data pipeline diagram, and an "Organizations and platforms supported" bar
- A 100–140 word About section and an Engineering Principles section that ties each principle to concrete practices
- Professional Experience as one card per engagement: title, employer, client, engagement type, and a Month YYYY duration, with résumé highlights
- Technical Expertise with an always-visible Core Expertise grid, the interactive pipeline stages, and a collapsed Additional Technologies list; a compact skills sphere sits beside the heading
- Featured Projects as case studies (provenance, simulation notice, problem, data flow, results, stack, source link) with the 3D finance phone and the SpaceX launch/landing preview
- Four featured data engineering certifications, with expiry dates where the issuer's verification page states them, and four more in an expandable list
- Animated navigation icons, an emerging profile portrait, and company scenes for NVIDIA, Microsoft, The Home Depot, and Uber
- A contact panel with the visible email address, LinkedIn, GitHub, X, a résumé download, and a copy-email confirmation that resets after ten seconds
- A standalone not-found page for unknown paths; legacy section paths such as `/about` still resolve to their sections
- Infinite animations (hero rails, Skills flow, project previews, skills sphere) pause off screen, in hidden tabs, and under reduced motion

## Stack

- React 19.3.1 + TypeScript 7.0.2/TSX + Vite 8.3.5
- React Router 7
- styled-components 6.6 + MUI 9.5
- @tsparticles/react + @tsparticles/slim 4.4
- Vitest 5.0.5 + Playwright 1.64.1 + @axe-core/playwright 4.14.1 (accessibility checks)

Direct dependencies are pinned to stable releases checked on October 25, 2026. Node.js uses the latest 24.x LTS patch, with `@types/node` kept on the matching 24.x release line. The workflow uses Ubuntu 24.04 LTS and SHA-pinned Actions with Node 24 runtimes. Dependency versions and their complete resolved tree are recorded in `package.json` and `package-lock.json`.

## Getting started

Use Node.js 24.22.1 LTS (pinned in `.nvmrc`) and npm 12.2.1 to match the deployment workflow. Dependency lifecycle scripts are disabled by `.npmrc`; the build works without them.

```bash
git clone https://github.com/mallireddy09/mallikarjun-website.git
cd mallikarjun-website
nvm install
nvm use
npm install --global npm@12.2.1 --ignore-scripts
npm ci
npm start
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Development server |
| `npm run typecheck` | Strict TypeScript checks, including tests |
| `npm run build` | Production build to `./build` |
| `npm test` | Run tests once |
| `npm run test:watch` | Watch tests during development |
| `npm run audit` | Check all dependencies for known vulnerabilities |
| `npm run preview` | Preview the production build |
| `npm run test:browser` | Test the production build in desktop/mobile Chromium |

To build locally with the live site's asset and router path:

```bash
PUBLIC_URL=/mallireddy09 npm run build
```

For production-browser checks, run `npx --no-install playwright install chromium`, build with `PUBLIC_URL=/mallireddy09 npm run build`, then run `npm run test:browser`. These checks exercise the actual bundle, navigation, and CSP enforcement.

## Site structure

The menu and page use the same typed section registry, so their order stays aligned. The site uses hash links to scroll between sections on the same page. Append these anchors to the live URL:

| Anchor | Section |
|-------|---------|
| `#home` | Home |
| `#about` | About Me |
| `#principles` | Engineering Principles |
| `#experience` | Professional Experience |
| `#skills` | Technical Expertise |
| `#projects` | Featured Projects |
| `#certifications` | Certifications |
| `#education` | Education |
| `#contact` | Contact |

Old `/certification` and `#certification` links resolve to `#certifications`, and `#expertise` resolves to `#skills`. Legacy section routes preserve query strings when normalized. Deep links wait for font layout. Any other path, including paths below `/resume/`, shows the not-found page.

Experience dates are stored and shown at month precision. Each engagement is its own entry, so separate consulting engagements for the same client are never merged and every duration appears once.

## Updating content

| Location | Content |
|----------|---------|
| `src/data/profile.ts` | Name, headline, hero summary, About paragraphs, engineering principles, supported organizations, company details, email, and social links |
| `src/data/Mallikarjun_Resume.pdf`, `src/data/resume.ts` | Original resume and its download file name; the `/resume/` viewer, hero, and contact downloads use the same file |
| `src/data/experience.ts` | One entry per engagement (title, employer, client, engagement type, month-precision dates, highlights) and education |
| `src/data/skills.ts` | Core Expertise and Additional Technologies, each linked to official documentation |
| `src/data/projects.ts` | Project case studies: provenance, summary, data flow, results, stack, and source link |
| `src/data/certification.ts` | Featured and additional certifications, with expiry dates only where verified |
| `src/data/sections.ts` | Section order, navigation labels, and legacy aliases |
| `index.html`, `vite.config.ts` | Page title, description, Open Graph/X cards, Person JSON-LD, and the generated `/resume/` and `404.html` entries |
| `public/sitemap.xml`, `public/robots.txt` | Sitemap for the home and resume URLs |
| `src/data/projectDemo.ts` | Precomputed finance snapshots, tab timing, bill calculations, pie percentages, and synchronized rocket telemetry |
| `src/data/pipeline.ts` | Pipeline definitions and examples |
| `src/Pages/`, `src/Components/`, `src/styles/` | Section views, interactive previews, layouts, and styling |
| `src/property.test.tsx`, `docs/invariants-and-proofs.md` | Generative property tests for historical bug fixes and formal invariant proofs |
| `public/brand-mr-squared.svg`, `public/*mr2*` | Shared MR² artwork, favicons, and app icons |

React components and tests use `.tsx`; data, helpers, hooks, and styles use `.ts`. `tsconfig.json` enables strict checking, and `src/types/portfolio.ts` holds shared content and theme types.

To update the resume, replace `src/data/Mallikarjun_Resume.pdf` (its source document is not tracked here). Run `node scripts/generate-resume-preview.mjs` to refresh the first-page WebP used by the homepage hover preview. The full-page viewer and download still use the original PDF. The browser tests check the document’s page count, identifying text, and exact download bytes. When the resume changes, update the matching site copy in `src/data/profile.ts` and `src/data/experience.ts`, and the metadata in `index.html` and `vite.config.ts`.

After updating the certificate artwork or the SpaceX sources in `assets-src/images/3d/`, run `node scripts/generate-image-previews.mjs` to refresh the smaller WebP previews in `public/`. Certificate links still open the original PNGs; `assets-src/` is not deployed.

### Interactive previews

The finance and rocket previews use simulated demo data; they do not connect to financial accounts or flight services.

- The finance phone cycles through Friends, Groups, and Activity every 4.2 seconds. Amounts stay fixed within each tab. On tab changes, the phone rows, total, monthly snapshot, and pie update together.
- The phone’s “Total balance” and the monthly snapshot’s main amount show the sum of the visible bills. Income and saved amount are separate; saved equals income minus bills. For Activity, `$880 + $230 + $415 = $1,525`.
- The 3D pie keeps a fixed orientation. Its slices and labels match the visible rows, and rounded percentages total 100%. The finance SVG recalculates only when the tab changes.
- Rocket position, altitude, vertical speed, exhaust, and smoke share one timeline. Altitude and speed reach zero at touchdown.
- Project playback pauses off screen and in hidden browser tabs. Reduced motion shows static previews; the hero scroll cue also stops animating.
- Pipeline hover previews leave navigation clear. Clicking or tapping a stage opens a modal that locks background scrolling while allowing its own content to scroll.

Artwork details and prompts are in [live project previews](docs/artwork/live-project-previews.md), [company scenes](docs/artwork/company-scenes.md), and the [profile prompt](docs/artwork/profile-3d.prompt.txt).

### Verification

```bash
npm run typecheck
npm test
PUBLIC_URL=/mallireddy09 npm run build
npm run test:browser
npm run audit
```

Unit tests cover content rules (month-precision dates, one entry per engagement, explicit employer/client relationships, About word count, single rendering of stage text, certification order), calculations, routing, and drawer focus. Playwright checks desktop and phone layouts at 320–1920 px in both themes, reduced-motion changes, profile links, modal scrolling, project demos, résumé downloads, asset loading, production CSP, automated WCAG 2.2 AA rules (axe-core) in both themes, and the build artifact served with GitHub Pages semantics (real 404 statuses for legacy and unknown paths). Hover-only cases are skipped on touch devices.

CI runs Chromium only. For a Firefox and WebKit pass, install the engines and opt in:

```bash
npx --no-install playwright install firefox webkit
PLAYWRIGHT_ALL_BROWSERS=1 npm run test:browser -- --project=firefox --project=webkit
```

For lab performance numbers, start `npm run preview -- --base=/mallireddy09/ --port=4174` and run `node scripts/measure-performance.mjs` (median of three cold loads, mobile throttled and desktop). These are lab values, not field Core Web Vitals. There is no separate lint script; TypeScript checks unused declarations and parameters.

### Build and TypeScript configuration

Vite builds from the root `index.html` into `build/`. TypeScript uses `moduleResolution: "bundler"`; Vitest runs the existing component and helper tests with jsdom. `PUBLIC_URL=/mallireddy09` sets Vite's base path and React Router's basename together.

The development and preview servers bind to loopback by default. Do not expose them as production servers. Only the contents of `build/` belong on the public host.

`npm run typecheck` also checks for unused local declarations and parameters. Before deleting assets, check application imports, CSS, HTML metadata, and manifest references: the MR² share image and app icons are used outside React components.

### Reusing existing code

- Use `src/helper/navigation.ts` for section scrolling; sidebar links, home buttons, and deep links share this implementation.
- Use `ExternalLink` for links that open in a new tab and `ProfileLinkPreview` for hero social/resume previews.
- Use `Title` for section headings (with an optional introduction). `Timeline` renders Experience and Education from `TimelineEntry` data, and `CertificationsSection` renders the certification cards.
- Use `usePlaybackEligibility` to pause any continuous animation off screen, in hidden tabs, and under reduced motion.
- Reuse `src/styles/shared.ts` for `MainLayout`, `InnerLayout`, glass surfaces, and gradient text, and `src/styles/media.ts` for the desktop/drawer breakpoint.
- Reuse `PrimaryButton` for outline CTAs; its resume action opens the local `/resume/` page.
- Use `publicAsset()` from `src/helper/publicAsset.ts` for public image URLs, including SVG images and CSS backgrounds, so they work under the deployment base path.
- The 3D artwork in `public/images/3d/` uses compressed WebP/JPEG images and transparent PNG cutouts where needed. Keep small icons at roughly 2–3 times their CSS dimensions; reserve larger assets for project illustrations. Timeline company logos load lazily.
- Scroll reveals respect reduced motion and reveal focused content immediately. Pipeline stage text uses a CSS wipe (`StageReveal`) and is rendered once, so copy, search, and screen readers see a single copy.
- Each skill appears once across `coreExpertise` and `additionalTechnologies` in `src/data/skills.ts`, and only technologies backed by the published resume are listed. Keep project-management tools in Additional Technologies.

## Contact

- Email: [mallireddy0612@gmail.com](mailto:mallireddy0612@gmail.com)
- LinkedIn: [mallireddy09](https://www.linkedin.com/in/mallireddy09/)
- X: [@mallireddy09](https://x.com/mallireddy09)

## Deploy

The current app version is `0.1.1`. Release tags use `v<version>` and match `package.json`. Production builds include `version.json` with the version and, in GitHub Actions, the source commit SHA.

Pushes to `main` in `mallireddy09/mallikarjun-website` trigger [`.github/workflows/publish.yml`](.github/workflows/publish.yml). The workflow runs on pull requests and pushes to `main`. Its `verify` job installs with lifecycle scripts disabled, audits every dependency, checks TypeScript, runs tests, and builds with `PUBLIC_URL=/mallireddy09`. Both jobs use Ubuntu 24.04 LTS with immutable Action commit pins and Node 24 Action runtimes. A separate `deploy` job runs only for `main`, downloads the verified build artifact, and publishes the generated files to the `gh-pages` branch of [mallireddy09/mallireddy09](https://github.com/mallireddy09/mallireddy09).

In the `mallireddy09/mallireddy09` repository's **Settings → Pages**, select **Deploy from a branch**, then **gh-pages** and **/ (root)**. The site URL is [mallireddy09.github.io/mallireddy09/](https://mallireddy09.github.io/mallireddy09/).

The source repository's `PAGES_DEPLOY_KEY` Actions secret contains a deploy key with write access to the publishing repository. The workflow uses `peaceiris/actions-gh-pages`, pinned to its v4.1.0 commit, to publish across repositories. The code remains in `mallikarjun-website`; `mallireddy09` holds the published build so the site's URL keeps the requested path.

`PUBLIC_URL` sets the asset paths and router basename. The build writes `404.html` (served by Pages for older section URLs such as `/about` and for unknown paths) and a `/resume/index.html` with its own title and canonical URL, so the browser tests exercise the same files that are published. Generated `build/` files are not committed to the source repository.

Pages serves this project under `/mallireddy09/`, so `robots.txt` there is informational only; crawlers read robots files at the origin root. Submit `https://mallireddy09.github.io/mallireddy09/sitemap.xml` in Google Search Console instead.

## Security controls

- `.npmrc` disables dependency lifecycle scripts. Keep this policy enabled for installs and CI; review any future exception before running it.
- CI fails on any reported dependency vulnerability. Dependabot checks npm dependencies and pinned GitHub Actions weekly.
- All workflow actions are pinned to commit SHAs. Checkout credentials are not persisted; the deployment key is available only in the separate publishing job, which runs no application or dependency scripts.
- Production HTML includes a Content Security Policy: scripts are restricted to the site and the exact JSON-LD hash, objects and form posts are blocked, images are same-origin (plus `data:`), and only Google Fonts is allowlisted for styles and fonts. Inline styles remain allowed for MUI/styled-components. Development HTML omits this production policy for Vite's development runtime.
- `.env*` and private-key files are ignored, except `.env.example`. Never put secrets into `VITE_*` variables: those are public client-side values.
- GitHub Pages enforces HTTPS and supplies HSTS. It does not provide configurable HTTP response headers. CSP `frame-ancestors`, `X-Content-Type-Options`, and `Permissions-Policy` require a host or reverse proxy supporting custom response headers; putting them in a meta tag or a `_headers` file does not configure GitHub Pages.
