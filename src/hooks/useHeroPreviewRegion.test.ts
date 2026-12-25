import { computeHeroPreviewRegion } from "./useHeroPreviewRegion";

describe("computeHeroPreviewRegion with horizontal top navigation", () => {
  test("places previews cleanly below the horizontal top header", () => {
    const region = computeHeroPreviewRegion(
      { width: 1440, height: 900 },
      { left: 64, right: 720 },
      { top: 440, bottom: 488 },
      { diagramLeft: 760, headerBottom: 68 },
    );
    expect(region).toEqual({ left: 64, top: 80, width: 656, height: 336 });
  });

  test("falls back below social icons when space between header and icons is too short", () => {
    const region = computeHeroPreviewRegion(
      { width: 1280, height: 800 },
      { left: 48, right: 640 },
      { top: 180, bottom: 228 },
      { diagramLeft: 700, impactBottom: 290, headerBottom: 68 },
    );
    expect(region).toEqual({ left: 48, top: 314, width: 592, height: 470 });
  });

  test("keeps diagram bounds when scrolled icons clamp belowTop to header minTop", () => {
    const region = computeHeroPreviewRegion(
      { width: 1440, height: 900 },
      { left: 64, right: 720 },
      { top: -20, bottom: 28 },
      { diagramLeft: 760, impactBottom: 40, headerBottom: 68 },
    );
    expect(region).toEqual({ left: 64, top: 80, width: 656, height: 804 });
  });

  test("returns null when trigger has scrolled under the horizontal header", () => {
    const region = computeHeroPreviewRegion(
      { width: 1440, height: 900 },
      { left: 64, right: 720 },
      { top: 440, bottom: 488 },
      { headerBottom: 68, trigger: { left: 100, right: 148, top: 20, bottom: 68 } },
    );
    expect(region).toBeNull();
  });
});
