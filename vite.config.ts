import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "vitest/config";
import packageMetadata from "./package.json" with { type: "json" };

const SITE_URL = "https://mallireddy09.github.io/mallireddy09/";
const RESUME_TITLE = "Resume | Mallikarjun Reddy Reddy";
const RESUME_DESCRIPTION = "Resume of Mallikarjun Reddy Reddy, Data Engineer: professional experience, technical skills, education, and certifications.";

function replaceOnce(html: string, pattern: RegExp, replacement: string) {
  if (!pattern.test(html)) throw new Error(`Expected ${pattern} in index.html`);
  return html.replace(pattern, replacement);
}

/** The resume route gets its own crawlable title, description, and canonical URL. */
export function resumeHtml(home: string) {
  const resumeUrl = `${SITE_URL}resume/`;
  return [
    [/<title>[^<]*<\/title>/, `<title>${RESUME_TITLE}</title>`],
    [/<meta name="description" content="[^"]*">/, `<meta name="description" content="${RESUME_DESCRIPTION}">`],
    [/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${RESUME_TITLE}">`],
    [/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${RESUME_DESCRIPTION}">`],
    [/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${resumeUrl}">`],
    [/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${RESUME_TITLE}">`],
    [/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${resumeUrl}"/>`],
  ].reduce((html, [pattern, replacement]) => replaceOnce(html, pattern as RegExp, replacement as string), home);
}

export default defineConfig({
  plugins: [react(), {
    name: "production-content-security-policy",
    apply: "build",
    transformIndexHtml(html) {
      const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
      if (!jsonLd) throw new Error("Expected portfolio JSON-LD block");
      const hash = createHash("sha256").update(jsonLd).digest("base64");
      return [{
        tag: "meta",
        attrs: {
          "http-equiv": "Content-Security-Policy",
          content: [
            "default-src 'self'",
            `script-src 'self' 'sha256-${hash}'`,
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com",
            "img-src 'self' data:",
            "connect-src 'self'",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'none'",
          ].join("; "),
        },
        injectTo: "head-prepend",
      }];
    },
  }, {
    name: "release-metadata",
    apply: "build",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: JSON.stringify({ version: packageMetadata.version, commit: process.env.GITHUB_SHA ?? null }) + "\n",
      });
    },
  }, {
    name: "static-route-entries",
    apply: "build",
    async writeBundle({ dir }) {
      if (!dir) return;
      const home = await readFile(join(dir, "index.html"), "utf8");
      const resumeDir = join(dir, "resume");
      await mkdir(resumeDir, { recursive: true });
      await writeFile(join(resumeDir, "index.html"), resumeHtml(home));
      // GitHub Pages serves 404.html, with a 404 status, for paths without a file; the app then normalizes legacy section URLs.
      await writeFile(join(dir, "404.html"), home);
    },
  }],
  base: process.env.PUBLIC_URL ? `${process.env.PUBLIC_URL.replace(/\/$/, "")}/` : "/",
  build: { outDir: "build" },
  server: { host: "127.0.0.1", port: 3000, strictPort: true },
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/setupTests.ts"],
  },
});
