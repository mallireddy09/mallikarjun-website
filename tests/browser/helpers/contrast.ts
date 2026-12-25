import type { Locator } from "@playwright/test";

export async function measureContrast(
  element: Locator,
  foreground: "color" | "backgroundColor" | "outlineColor",
  backgroundTarget: "self" | "body" | string = "self",
): Promise<number> {
  return element.evaluate((node, { foreground, backgroundTarget }) => {
    const resolveRgb = (color: string) => {
      const rgb = color.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
      if (rgb) return rgb.slice(1).map(Number);
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const context = canvas.getContext("2d", { willReadFrequently: true })!;
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
      return [r, g, b];
    };
    const luminance = (color: string) =>
      resolveRgb(color)
        .map(channel => channel / 255)
        .map(channel => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
        .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
    const style = getComputedStyle(node);
    const bgNode = backgroundTarget === "self"
      ? node
      : backgroundTarget === "body"
        ? document.body
        : node.closest(backgroundTarget);
    if (!bgNode) throw new Error(`Missing background node for ${backgroundTarget}`);
    const bgColor = getComputedStyle(bgNode).backgroundColor;
    const fgColor = style[foreground];
    if (!/^rgb\(\d+, \d+, \d+\)$/.test(bgColor)) {
      throw new Error(`Expected an opaque RGB background color, got ${bgColor}`);
    }
    const a = luminance(fgColor);
    const b = luminance(bgColor);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }, { foreground, backgroundTarget });
}
