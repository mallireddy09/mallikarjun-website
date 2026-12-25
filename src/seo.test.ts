import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PROFILE } from "./data/profile";
import experience, { education } from "./data/experience";
import { skillMatrix } from "./data/skills";

const SAFE_SVG_TAGS = new Set([
  "svg", "title", "desc", "defs", "g", "path", "rect", "circle", "ellipse",
  "polygon", "polyline", "line", "lineargradient", "radialgradient", "stop",
  "clippath", "mask", "filter", "fegaussianblur", "fecolormatrix", "femerge",
  "femergenode", "feflood", "feblend", "feoffset", "fecomposite", "fedropshadow",
  "style", "metadata", "namedview", "rdf", "work", "format", "type", "description",
]);

function walkFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  return entries.flatMap(entry => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walkFiles(full) : [full];
  });
}

const base = "https://mallireddy09.github.io/mallireddy09/";
const html = new DOMParser().parseFromString(readFileSync("index.html", "utf8"), "text/html");

function meta(key: string) {
  const tags = html.querySelectorAll<HTMLMetaElement>(`meta[name="${key}"], meta[property="${key}"]`);
  expect(tags, key).toHaveLength(1);
  return tags[0].content;
}

test("the initial document describes the same person and current role as the portfolio", () => {
  expect(html.querySelectorAll("title")).toHaveLength(1);
  expect(html.title).toContain(PROFILE.name);
  expect(meta("description").length).toBeLessThanOrEqual(160);
  expect(html.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  expect(html.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(base);
  const blocks = html.querySelectorAll('script[type="application/ld+json"]');
  expect(blocks).toHaveLength(1);
  const current = experience.find(group => group.employment?.current)!;
  const person = JSON.parse(blocks[0].textContent ?? "");
  expect(person).toMatchObject({
    "@context": "https://schema.org", "@type": "Person", name: PROFILE.name, url: base,
    email: PROFILE.email,
    jobTitle: current.details[0].title, worksFor: { name: current.organization.name },
    sameAs: [PROFILE.github, PROFILE.linkedin, PROFILE.twitter],
    alumniOf: education.map(group => ({ url: group.organization.url })),
  });
  expect(person).not.toHaveProperty("headline");
  expect(meta("description")).toContain(`${current.details[0].title} at ${current.organization.name}`);
  expect(html.querySelector("noscript")?.textContent).toContain(PROFILE.name);
});

test("social cards share the canonical URL, description and real PNG dimensions", () => {
  expect(meta("og:type")).toBe("website");
  expect(meta("og:url")).toBe(base);
  expect(meta("twitter:card")).toBe("summary_large_image");
  for (const prefix of ["og", "twitter"]) {
    expect(meta(`${prefix}:title`)).toContain(PROFILE.name);
    expect(meta(`${prefix}:description`)).toBe(meta("description"));
    expect(meta(`${prefix}:image`)).toBe(`${base}share-mr.png`);
    expect(meta(`${prefix}:image:alt`)).toContain("MR");
  }
  const image = readFileSync("public/share-mr.png");
  expect(meta("og:image:type")).toBe("image/png");
  expect(image.toString("ascii", 1, 4)).toBe("PNG");
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
  expect([Number(meta("og:image:width")), Number(meta("og:image:height"))]).toEqual([1200, 630]);
});

test("favicons and manifest icons use the original MR vector artwork with valid files and sizes", () => {
  expect(html.querySelector('link[rel="icon"][type="image/svg+xml"]')?.getAttribute("href")).toBe("%BASE_URL%favicon-mr.svg");
  expect(html.querySelector('link[rel="icon"][type="image/x-icon"]')?.getAttribute("href")).toBe("%BASE_URL%favicon-mr.ico");
  expect(html.querySelector('link[rel="apple-touch-icon"]')?.getAttribute("href")).toBe("%BASE_URL%apple-touch-icon-mr.png");

  const svg = readFileSync("public/favicon-mr.svg", "utf8");
  expect(svg).toMatch(/<svg\b[^>]*viewBox="0 0 512 512"/);

  const ico = readFileSync("public/favicon-mr.ico");
  expect([ico.readUInt16LE(0), ico.readUInt16LE(2)]).toEqual([0, 1]);
  expect(ico.readUInt16LE(4)).toBeGreaterThanOrEqual(4);

  for (const [file, size] of [
    ["public/apple-touch-icon-mr.png", 180],
    ["public/icon-mr-192.png", 192],
    ["public/icon-mr-512.png", 512],
  ] as const) {
    const png = readFileSync(file);
    expect(png.toString("ascii", 1, 4)).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size]);
  }

  const manifest = JSON.parse(readFileSync("public/manifest.json", "utf8")) as {
    short_name: string;
    icons: Array<{ src: string }>;
  };
  expect(manifest.short_name).toBe("MR");
  expect(manifest.icons.map(icon => icon.src)).toEqual([
    "favicon-mr.svg", "favicon-mr.ico", "icon-mr-192.png", "icon-mr-512.png",
  ]);
});

test("every published SVG uses only safe static elements and every skill asset is referenced", () => {
  const publicSvgs = walkFiles("public").filter(file => file.endsWith(".svg"));
  expect(publicSvgs.length).toBeGreaterThan(0);

  for (const file of publicSvgs) {
    const raw = readFileSync(file, "utf8");
    expect(raw, file).not.toMatch(/<!(?:DOCTYPE|ENTITY)\b/i);
    expect(raw, file).not.toMatch(/@import\b|url\(\s*['"]?(?:https?:|data:|javascript:)/i);
    const doc = new DOMParser().parseFromString(raw, "image/svg+xml");
    expect(doc.querySelector("parsererror"), file).toBeNull();
    expect(doc.documentElement.localName.toLowerCase(), file).toBe("svg");

    for (const el of doc.querySelectorAll("*")) {
      const tag = el.localName.toLowerCase();
      expect(SAFE_SVG_TAGS.has(tag), `${file}: unexpected <${tag}>`).toBe(true);
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase();
        const value = attr.value.trim();
        expect(name, `${file}: ${name}`).not.toMatch(/^on[a-z]/);
        if (name === "href" || name === "xlink:href") {
          expect(value, `${file}: ${name}="${value}"`).toMatch(/^#[a-zA-Z0-9_-]+$/);
        }
        expect(value, `${file}: ${name}`).not.toMatch(/^\s*(?:javascript|data):/i);
      }
    }
  }

  const referencedLogos = new Set(skillMatrix.flatMap(group => group.items).map(item => item.logo).filter(Boolean));
  const diskLogos = readdirSync("public/images/skills").sort();
  expect(diskLogos).toEqual([...referencedLogos].sort());
});

test("the sitemap lists the canonical document without section fragments or duplicate routes", () => {
  const xml = new DOMParser().parseFromString(readFileSync("public/sitemap.xml", "utf8"), "application/xml");
  expect(xml.querySelector("parsererror")).toBeNull();
  expect(xml.documentElement.namespaceURI).toBe("http://www.sitemaps.org/schemas/sitemap/0.9");
  expect([...xml.querySelectorAll("urlset > url > loc")].map(node => node.textContent)).toEqual([base]);
  const robots = readFileSync("public/robots.txt", "utf8");
  expect(robots).toContain(`Sitemap: ${base}sitemap.xml`);
  expect(robots).not.toMatch(/^Disallow:\s*\//im);
  expect(meta("robots")).toBe("index, follow");
});

test("critical local font faces are preloaded and every bundled weight is valid WOFF2 with licenses", () => {
  expect(html.querySelector('link[href*="fonts.googleapis.com"]')).toBeNull();
  const fonts = html.querySelectorAll('link[rel="preload"][as="font"]');
  expect([...fonts].map(node => node.getAttribute("href"))).toEqual([
    "%BASE_URL%fonts/nunito-latin-400-normal.woff2",
    "%BASE_URL%fonts/nunito-latin-700-normal.woff2",
  ]);
  for (const font of fonts) expect(font.hasAttribute("crossorigin")).toBe(true);
  const bundledWeights = {
    nunito: [400, 500, 600, 700],
    "source-code-pro": [400, 500, 600],
  } as const;
  for (const [family, weights] of Object.entries(bundledWeights)) {
    for (const weight of weights) {
      const data = readFileSync(`public/fonts/${family}-latin-${weight}-normal.woff2`);
      expect(data.toString("ascii", 0, 4)).toBe("wOF2");
    }
    const license = readFileSync(`public/fonts/${family}-OFL.txt`, "utf8");
    expect(license).toContain("SIL Open Font License");
    expect(license).toContain(family === "nunito" ? "The Nunito Project Authors" : "Adobe Systems Incorporated");
  }
});
