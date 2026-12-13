import { readFileSync } from "node:fs";
import { PROFILE } from "./data/profile";
import experience, { education } from "./data/experience";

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
    expect(meta(`${prefix}:image`)).toBe(`${base}share-mr-squared.png`);
    expect(meta(`${prefix}:image:alt`)).toContain("MR²");
  }
  const image = readFileSync("public/share-mr-squared.png");
  expect(meta("og:image:type")).toBe("image/png");
  expect(image.toString("ascii", 1, 4)).toBe("PNG");
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
  expect([Number(meta("og:image:width")), Number(meta("og:image:height"))]).toEqual([1200, 630]);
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

test("only the critical local face is preloaded and both fonts include their licenses", () => {
  expect(html.querySelector('link[href*="fonts.googleapis.com"]')).toBeNull();
  const fonts = html.querySelectorAll('link[rel="preload"][as="font"]');
  expect(fonts).toHaveLength(1);
  expect(fonts[0].getAttribute("href")).toBe("%BASE_URL%fonts/nunito-latin-400-normal.woff2");
  expect(fonts[0].hasAttribute("crossorigin")).toBe(true);
  for (const family of ["nunito", "source-code-pro"]) {
    const data = readFileSync(`public/fonts/${family}-latin-400-normal.woff2`);
    expect(data.toString("ascii", 0, 4)).toBe("wOF2");
    const license = readFileSync(`public/fonts/${family}-OFL.txt`, "utf8");
    expect(license).toContain("SIL Open Font License");
    expect(license).toContain(family === "nunito" ? "The Nunito Project Authors" : "Adobe Systems Incorporated");
  }
});
