// Run with: node scripts/generate-image-previews.mjs
// Uses pdfjs-dist's optional @napi-rs/canvas from the existing lockfile.
import { stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.resolve("pdfjs-dist/legacy/build/pdf.mjs"));
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const root = new URL("../", import.meta.url);

const certificates = [
  "databricks_de", "fabric_ae", "fabric_de", "google_ada",
  "google_ai", "google_cloud_pde", "google_da", "mongodb_python",
];
const images = [
  ...certificates.map(name => [
    `src/img/certification/${name}.png`, `src/img/certification/${name}-thumb.webp`, 384, 88,
  ]),
  ["public/images/3d/spacex-pad-live.jpg", "public/images/3d/spacex-pad-live.webp", 1200, 82],
  ["public/images/3d/spacex-rocket-live.png", "public/images/3d/spacex-rocket-live.webp", 384, 88],
  ["public/images/3d/profile-mallikarjun-3d.png", "public/images/3d/profile-mallikarjun-3d-small.webp", 160, 94],
  ["public/images/3d/profile-mallikarjun-3d.png", "public/images/3d/profile-mallikarjun-3d.webp", 384, 94],
  ["public/images/3d/gitam-brand-clear.png", "public/images/3d/gitam-brand-clear.webp", 432, 94],
  ["src/img/arjun_image.jpg", "src/img/arjun_image-thumb.webp", 96, 90],
];

for (const [sourcePath, outputPath, maxWidth, quality] of images) {
  const source = new URL(sourcePath, root);
  const image = await loadImage(source);
  const width = Math.min(image.width, maxWidth);
  const height = Math.round(image.height * width / image.width);
  const canvas = createCanvas(width, height);
  const context = canvas.getContext("2d");
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);
  const webp = canvas.encodeSync("webp", quality);
  await writeFile(new URL(outputPath, root), webp);
  console.log(`${outputPath}: ${width}×${height}, ${(await stat(source)).size} → ${webp.length} bytes`);
}
