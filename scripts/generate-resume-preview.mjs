import { readFile, writeFile } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const source = new URL("../src/data/Mallikarjun_Resume.pdf", import.meta.url);
const output = new URL("../src/data/Mallikarjun_Resume_Preview.webp", import.meta.url);
const task = getDocument({ data: new Uint8Array(await readFile(source)), useWasm: false });

try {
  const document = await task.promise;
  const page = await document.getPage(1);
  const original = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: 540 / original.width });
  const { canvas } = document.canvasFactory.create(Math.ceil(viewport.width), Math.ceil(viewport.height));
  await page.render({ canvas, viewport }).promise;
  await writeFile(output, await canvas.encode("webp", 88));
} finally {
  await task.destroy();
}
