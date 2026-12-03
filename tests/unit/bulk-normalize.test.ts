import { describe, expect, it } from "vitest";
import {
  applyBulkFormatPreset,
  DEFAULT_BULK_NORMALIZE_OPTIONS,
  isFilledIconForBulk,
  normalizeBulkSvg,
  summarizeBulkNormalization,
  type BulkNormalizationIconInput,
} from "../../src/lib/svg/bulk-normalize.js";

const LUCIDE_ICON: BulkNormalizationIconInput = {
  id: "lucide-home",
  name: "home",
  librarySlug: "lucide",
  style: "outline",
  isFilled: false,
  flags: 0,
  svgPath:
    '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  viewBox: "0 0 24 24",
  width: 24,
  height: 24,
  strokeWidth: 2,
};

const ICONOIR_LARGE_ICON: BulkNormalizationIconInput = {
  id: "iconoir-accessibility",
  name: "accessibility",
  librarySlug: "iconoir",
  style: "outline",
  isFilled: false,
  flags: 0,
  svgPath:
    '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="butt" stroke-linejoin="miter"><path d="M12 22c5.5 0 10-4.5 10-10"/><path fill="currentColor" d="M12 7a.5.5 0 1 1 0-1"/></g>',
  viewBox: "0 0 48 48",
  width: 48,
  height: 48,
  strokeWidth: 1.5,
};

const BOOTSTRAP_FILLED_ICON: BulkNormalizationIconInput = {
  id: "bootstrap-123",
  name: "123",
  librarySlug: "bootstrap",
  style: "fill",
  isFilled: true,
  flags: 1,
  svgPath: '<path fill="currentColor" d="M0 0h16v16H0z"/>',
  viewBox: "0 0 16 16",
  width: 16,
  height: 16,
  strokeWidth: 0,
};

const FONTAWESOME_NONSQUARE_ICON: BulkNormalizationIconInput = {
  id: "font-awesome-bookmark",
  name: "bookmark",
  librarySlug: "font-awesome",
  style: "solid",
  isFilled: true,
  flags: 1,
  svgPath: '<path fill="#111111" d="M0 0h448v512H0z"/>',
  viewBox: "0 0 448 512",
  width: 448,
  height: 512,
  strokeWidth: 0,
};

describe("Bulk export cross-library normalization", () => {
  it("applies preset dimensions and stroke weights cleanly", () => {
    const lucide = applyBulkFormatPreset(DEFAULT_BULK_NORMALIZE_OPTIONS, "lucide");
    expect(lucide.size).toBe(24);
    expect(lucide.strokeWidth).toBe(2);
    expect(lucide.linecap).toBe("round");

    const hero = applyBulkFormatPreset(lucide, "heroicons");
    expect(hero.size).toBe(24);
    expect(hero.strokeWidth).toBe(1.5);

    const bs = applyBulkFormatPreset(hero, "bootstrap");
    expect(bs.size).toBe(16);
  });

  it("emits clean 24x24 2px round stroke SVG for Lucide without redundant wrapper", () => {
    const opts = applyBulkFormatPreset(DEFAULT_BULK_NORMALIZE_OPTIONS, "lucide");
    const svg = normalizeBulkSvg(LUCIDE_ICON, opts);
    expect(svg).toContain('viewBox="0 0 24 24"');
    expect(svg).toContain('width="24"');
    expect(svg).toContain('height="24"');
    expect(svg).toContain('fill="none"');
    expect(svg).toContain('stroke="currentColor"');
    expect(svg).toContain('stroke-width="2"');
    expect(svg).toContain('stroke-linecap="round"');
    expect(svg).not.toContain("<g transform=");
  });

  it("rescales non-24px stroke icon geometry and compensates inner stroke-width", () => {
    const opts = applyBulkFormatPreset(DEFAULT_BULK_NORMALIZE_OPTIONS, "lucide");
    const svg = normalizeBulkSvg(ICONOIR_LARGE_ICON, opts);
    // 48x48 -> 24x24 has scale = 0.5, so inner stroke = 2 / 0.5 = 4
    expect(svg).toContain('viewBox="0 0 24 24"');
    expect(svg).toContain('transform="scale(0.5)" stroke-width="4"');
    expect(svg).toContain('fill="currentColor"');
    expect(svg).not.toContain('stroke-width="1.5"');
    expect(svg).not.toContain('stroke-linecap="butt"');
  });

  it("scales filled icons uniformly and centers non-square viewBoxes without adding stroke outlines", () => {
    const opts = applyBulkFormatPreset(DEFAULT_BULK_NORMALIZE_OPTIONS, "lucide");

    const bsSvg = normalizeBulkSvg(BOOTSTRAP_FILLED_ICON, opts);
    expect(isFilledIconForBulk(BOOTSTRAP_FILLED_ICON)).toBe(true);
    expect(bsSvg).toContain('viewBox="0 0 24 24"');
    expect(bsSvg).toContain('fill="currentColor"');
    expect(bsSvg).toContain('stroke="none"');
    expect(bsSvg).toContain('transform="scale(1.5)"');

    const faSvg = normalizeBulkSvg(FONTAWESOME_NONSQUARE_ICON, opts);
    expect(faSvg).toContain('viewBox="0 0 24 24"');
    expect(faSvg).toContain('stroke="none"');
    // 448 * (24/512) = 21 -> centered tx = (24 - 21)/2 = 1.5
    expect(faSvg).toContain("translate(1.5 0) scale(0.0469)");
    expect(faSvg).not.toContain("#111111");
  });

  it("respects custom hex color override when useCurrentColor is false", () => {
    const svg = normalizeBulkSvg(LUCIDE_ICON, {
      preset: "custom",
      size: 32,
      strokeWidth: 1.75,
      linecap: "square",
      linejoin: "miter",
      useCurrentColor: false,
      color: "#c1dd2d",
    });
    expect(svg).toContain('viewBox="0 0 32 32"');
    expect(svg).toContain('width="32"');
    expect(svg).toContain('stroke="#c1dd2d"');
    expect(svg).toContain('stroke-width="1.75"');
    expect(svg).toContain('stroke-linecap="square"');
    expect(svg).toContain('stroke-linejoin="miter"');
  });

  it("summarizes mixed stroke and solid icon counts cleanly", () => {
    const opts = applyBulkFormatPreset(DEFAULT_BULK_NORMALIZE_OPTIONS, "lucide");
    const stats = summarizeBulkNormalization(
      [LUCIDE_ICON, ICONOIR_LARGE_ICON, BOOTSTRAP_FILLED_ICON],
      opts,
    );
    expect(stats.total).toBe(3);
    expect(stats.strokeCount).toBe(2);
    expect(stats.filledCount).toBe(1);
    expect(stats.summaryText).toContain("2 stroke → 24×24, 2px round");
    expect(stats.summaryText).toContain("1 solid scaled → 24×24");
  });
});
