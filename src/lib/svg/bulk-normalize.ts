import { normalizeSvgBody, parseViewBox, escapeXml, clampNumber } from "./normalize.js";
import type { IconSvgInput } from "./types.js";

export type BulkPresetId =
  | "original"
  | "lucide"
  | "tabler"
  | "heroicons"
  | "iconoir"
  | "feather"
  | "bootstrap"
  | "material"
  | "fontawesome"
  | "custom";

export type BulkLinecap = "round" | "butt" | "square";
export type BulkLinejoin = "round" | "bevel" | "miter";

export interface BulkNormalizationPreset {
  id: Exclude<BulkPresetId, "original" | "custom">;
  label: string;
  shortLabel: string;
  size: number;
  strokeWidth: number;
  linecap: BulkLinecap;
  linejoin: BulkLinejoin;
}

export interface BulkNormalizationOptions {
  preset: BulkPresetId;
  size: number;
  strokeWidth: number;
  linecap: BulkLinecap;
  linejoin: BulkLinejoin;
  useCurrentColor: boolean;
  color?: string;
}

export interface BulkNormalizationIconInput extends IconSvgInput {
  isFilled?: boolean;
  flags?: number;
}

export interface BulkNormalizationStats {
  total: number;
  strokeCount: number;
  filledCount: number;
  label: string;
  summaryText: string;
}

const FILL_STYLES = new Set(["fill", "solid", "bold"]);

export const BULK_FORMAT_PRESETS: readonly BulkNormalizationPreset[] = [
  {
    id: "lucide",
    label: "Lucide (24×24 · 2px stroke)",
    shortLabel: "Lucide",
    size: 24,
    strokeWidth: 2,
    linecap: "round",
    linejoin: "round",
  },
  {
    id: "tabler",
    label: "Tabler Icons (24×24 · 2px stroke)",
    shortLabel: "Tabler",
    size: 24,
    strokeWidth: 2,
    linecap: "round",
    linejoin: "round",
  },
  {
    id: "heroicons",
    label: "Heroicons (24×24 · 1.5px stroke)",
    shortLabel: "Heroicons",
    size: 24,
    strokeWidth: 1.5,
    linecap: "round",
    linejoin: "round",
  },
  {
    id: "iconoir",
    label: "Iconoir (24×24 · 1.5px stroke)",
    shortLabel: "Iconoir",
    size: 24,
    strokeWidth: 1.5,
    linecap: "round",
    linejoin: "round",
  },
  {
    id: "feather",
    label: "Feather (24×24 · 2px stroke)",
    shortLabel: "Feather",
    size: 24,
    strokeWidth: 2,
    linecap: "round",
    linejoin: "round",
  },
  {
    id: "bootstrap",
    label: "Bootstrap Icons (16×16)",
    shortLabel: "Bootstrap",
    size: 16,
    strokeWidth: 1.5,
    linecap: "round",
    linejoin: "round",
  },
  {
    id: "material",
    label: "Material Design (24×24)",
    shortLabel: "Material",
    size: 24,
    strokeWidth: 2,
    linecap: "round",
    linejoin: "round",
  },
  {
    id: "fontawesome",
    label: "FontAwesome (512×512)",
    shortLabel: "FontAwesome",
    size: 512,
    strokeWidth: 32,
    linecap: "round",
    linejoin: "round",
  },
] as const;

export const DEFAULT_BULK_NORMALIZE_OPTIONS: BulkNormalizationOptions = {
  preset: "original",
  size: 24,
  strokeWidth: 2,
  linecap: "round",
  linejoin: "round",
  useCurrentColor: true,
};

export function getBulkFormatPreset(
  id: BulkPresetId,
): BulkNormalizationPreset | null {
  if (id === "original" || id === "custom") return null;
  return BULK_FORMAT_PRESETS.find((entry) => entry.id === id) ?? null;
}

export function applyBulkFormatPreset(
  current: BulkNormalizationOptions,
  presetId: BulkPresetId,
): BulkNormalizationOptions {
  if (presetId === "original") {
    return { ...current, preset: "original" };
  }
  if (presetId === "custom") {
    return { ...current, preset: "custom" };
  }
  const found = getBulkFormatPreset(presetId);
  if (!found) {
    return { ...current, preset: "original" };
  }
  return {
    ...current,
    preset: found.id,
    size: found.size,
    strokeWidth: found.strokeWidth,
    linecap: found.linecap,
    linejoin: found.linejoin,
  };
}

/**
 * Determines whether an icon renders primarily via filled geometry rather than
 * centerline strokes, preventing solid icons from getting bloated stroke outlines.
 */
export function isFilledIconForBulk(icon: BulkNormalizationIconInput): boolean {
  if (typeof icon.isFilled === "boolean") return icon.isFilled;
  if (typeof icon.flags === "number" && (icon.flags & 1) === 1) return true;
  if (icon.style && FILL_STYLES.has(icon.style.toLowerCase())) return true;
  const raw = icon.svgPath || icon.svgContent || "";
  if (icon.strokeWidth === 0 && !/\sstroke="(?!none\b)/i.test(raw)) {
    return true;
  }
  if (/\sfill="currentColor"/i.test(raw) && !/\sstroke="(?!none\b)/i.test(raw)) {
    return true;
  }
  return false;
}

function fmtNum(value: number): string {
  const rounded = Math.round(value * 10000) / 10000;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/**
 * Produces a standalone `<svg>` normalized to the requested target viewBox size,
 * pixel dimensions, stroke weight (with automatic scale compensation for non-24px
 * source viewBoxes), and linecap/linejoin geometry.
 */
export function normalizeBulkSvg(
  icon: BulkNormalizationIconInput,
  options: BulkNormalizationOptions,
): string {
  const targetSize = clampNumber(options.size, 8, 512);
  const targetStroke = clampNumber(options.strokeWidth, 0.25, 64);
  const linecap: BulkLinecap = options.linecap || "round";
  const linejoin: BulkLinejoin = options.linejoin || "round";
  const paint =
    options.useCurrentColor !== false || !options.color
      ? "currentColor"
      : options.color;

  const srcRect = parseViewBox(icon.viewBox, icon.width, icon.height);
  const scale = Math.min(targetSize / srcRect.width, targetSize / srcRect.height);
  const scaledW = srcRect.width * scale;
  const scaledH = srcRect.height * scale;
  const tx = (targetSize - scaledW) / 2 - srcRect.x * scale;
  const ty = (targetSize - scaledH) / 2 - srcRect.y * scale;
  const needsTransform =
    Math.abs(scale - 1) > 1e-4 ||
    Math.abs(tx) > 1e-4 ||
    Math.abs(ty) > 1e-4;

  const filled = isFilledIconForBulk(icon);

  let body = normalizeSvgBody(icon);
  if (paint !== "currentColor") {
    const escapedPaint = escapeXml(paint);
    body = body
      .replace(/fill="currentColor"/g, `fill="${escapedPaint}"`)
      .replace(/stroke="currentColor"/g, `stroke="${escapedPaint}"`);
  }

  const targetViewBox = `0 0 ${fmtNum(targetSize)} ${fmtNum(targetSize)}`;
  const sizeAttr = fmtNum(targetSize);
  const ariaLabel = escapeXml(`${icon.name || icon.id} icon`);

  let transformAttr = "";
  if (needsTransform) {
    const parts: string[] = [];
    if (Math.abs(tx) > 1e-4 || Math.abs(ty) > 1e-4) {
      parts.push(`translate(${fmtNum(tx)} ${fmtNum(ty)})`);
    }
    if (Math.abs(scale - 1) > 1e-4) {
      parts.push(`scale(${fmtNum(scale)})`);
    }
    transformAttr = parts.join(" ");
  }

  if (filled) {
    const wrapped = transformAttr
      ? `<g transform="${transformAttr}">${body}</g>`
      : body;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${targetViewBox}" width="${sizeAttr}" height="${sizeAttr}" role="img" aria-label="${ariaLabel}" fill="${escapeXml(paint)}" stroke="none">${wrapped}</svg>`;
  }

  // Strip hardcoded stroke presentation overrides on child primitives so every
  // normalized stroke icon adheres cleanly to the chosen weight, cap, and join.
  body = body
    .replace(/\sstroke-width="[^"]*"/gi, "")
    .replace(/\sstroke-width='[^']*'/gi, "")
    .replace(/\sstroke-linecap="[^"]*"/gi, "")
    .replace(/\sstroke-linecap='[^']*'/gi, "")
    .replace(/\sstroke-linejoin="[^"]*"/gi, "")
    .replace(/\sstroke-linejoin='[^']*'/gi, "");

  // Compensate inner stroke width when scaling from a different source viewBox
  // (e.g., 48x48 -> 24x24 scales by 0.5, so inner stroke = targetStroke / 0.5).
  const compensatedStroke = targetStroke / scale;
  const wrapped = transformAttr
    ? `<g transform="${transformAttr}" stroke-width="${fmtNum(compensatedStroke)}">${body}</g>`
    : body;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${targetViewBox}" width="${sizeAttr}" height="${sizeAttr}" role="img" aria-label="${ariaLabel}" fill="none" stroke="${escapeXml(paint)}" stroke-width="${fmtNum(targetStroke)}" stroke-linecap="${linecap}" stroke-linejoin="${linejoin}">${wrapped}</svg>`;
}

export function formatBulkPresetSummary(
  options: BulkNormalizationOptions,
): string {
  if (options.preset === "original") return "Original";
  const preset = getBulkFormatPreset(options.preset);
  const name = preset ? preset.shortLabel : "Custom";
  return `${name} · ${fmtNum(options.size)}px / ${fmtNum(options.strokeWidth)}`;
}

export function summarizeBulkNormalization(
  icons: readonly BulkNormalizationIconInput[],
  options: BulkNormalizationOptions,
): BulkNormalizationStats {
  let strokeCount = 0;
  let filledCount = 0;
  for (const icon of icons) {
    if (isFilledIconForBulk(icon)) filledCount += 1;
    else strokeCount += 1;
  }

  const label = formatBulkPresetSummary(options);
  if (options.preset === "original") {
    return {
      total: icons.length,
      strokeCount,
      filledCount,
      label,
      summaryText: "Keeping each icon's original library viewBox and stroke.",
    };
  }

  const size = fmtNum(clampNumber(options.size, 8, 512));
  const stroke = fmtNum(clampNumber(options.strokeWidth, 0.25, 64));
  const parts: string[] = [];
  if (strokeCount > 0 || icons.length === 0) {
    parts.push(`${strokeCount || icons.length} stroke → ${size}×${size}, ${stroke}px ${options.linecap}`);
  }
  if (filledCount > 0) {
    parts.push(`${filledCount} solid scaled → ${size}×${size}`);
  }
  return {
    total: icons.length,
    strokeCount,
    filledCount,
    label,
    summaryText: parts.join(" · "),
  };
}
