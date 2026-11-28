#!/usr/bin/env node
/**
 * Palette contrast gate.
 *
 * Parses the design tokens straight out of `src/app/globals.css` — the stylesheet
 * is the single source of truth, so a hex changed there is measured here without
 * anyone re-typing it — and also reads the category hues out of
 * `src/lib/theme/palette.ts`, because those fill chart segments and swatches that
 * no CSS token describes.
 *
 * Thresholds are WCAG 2.2 AA, applied strictly: 4.5:1 to *all* text including
 * 12px labels and axis ticks, 3:1 to every non-text boundary a control relies on
 * (WCAG 1.4.11). Translucent inks are alpha-composited over the surface in the
 * browser's own order before measuring, so no pair is credited a ratio it only
 * has over white.
 *
 * Run with `pnpm contrast`. Exits non-zero when any pair falls below its bar.
 */

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const cssSource = readFileSync(resolve(here, '../src/app/globals.css'), 'utf8');
const paletteSource = readFileSync(resolve(here, '../src/lib/theme/palette.ts'), 'utf8');

/** Reads `--name: value;` declarations from the first `:root` block. */
function readTokens(source) {
  const start = source.indexOf(':root {');
  if (start < 0) throw new Error('globals.css has no :root block');
  const end = source.indexOf('\n}', start);
  const block = source.slice(start, end);
  const tokens = new Map();
  for (const match of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    tokens.set(match[1], match[2].trim());
  }
  return tokens;
}

/** Reads `Name: '#RRGGBB'` entries out of a `Record<string, string>` block. */
function readCategoryColors(source) {
  const start = source.indexOf('export const CATEGORY_COLORS');
  if (start < 0) throw new Error('palette.ts has no CATEGORY_COLORS block');
  const end = source.indexOf('} as const;', start);
  const block = source.slice(start, end);
  const colors = [];
  for (const match of block.matchAll(/^\s*(?:'([^']+)'|([\w &]+)):\s*'(#[0-9A-Fa-f]{6})',/gm)) {
    const name = match[1] ?? match[2].trim();
    colors.push({ name, hex: match[3] });
  }
  if (colors.length === 0) throw new Error('CATEGORY_COLORS block parsed empty');
  return colors;
}

const tokens = readTokens(cssSource);
const categoryColors = readCategoryColors(paletteSource);

/** Resolves a short token name (`ink-950`) to its literal value, following `var()`. */
function token(name) {
  const key = tokens.has(`color-${name}`) ? `color-${name}` : name;
  const raw = tokens.get(key);
  if (raw === undefined) throw new Error(`unknown token --${key}`);
  const ref = /^var\(--([\w-]+)\)$/.exec(raw);
  return ref === null ? raw : token(ref[1]);
}

/** Parses #rgb/#rrggbb/rgba() into `{ r, g, b, a }` with 0–255 channels. */
function parseColor(value) {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (hex !== null) {
    const digits = hex[1];
    const expand = (slice) => parseInt(slice, 16);
    if (digits.length === 3) {
      return {
        r: expand(digits[0] + digits[0]),
        g: expand(digits[1] + digits[1]),
        b: expand(digits[2] + digits[2]),
        a: 1,
      };
    }
    return {
      r: expand(digits.slice(0, 2)),
      g: expand(digits.slice(2, 4)),
      b: expand(digits.slice(4, 6)),
      a: 1,
    };
  }
  const rgba =
    /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)$/i.exec(value.trim());
  if (rgba !== null) {
    return {
      r: Number(rgba[1]),
      g: Number(rgba[2]),
      b: Number(rgba[3]),
      a: rgba[4] === undefined ? 1 : Number(rgba[4]),
    };
  }
  throw new Error(`cannot parse color: ${value}`);
}

/** Composites a possibly translucent foreground over an opaque background. */
function composite(fg, bg) {
  const mix = (f, b) => Math.round(f * fg.a + b * (1 - fg.a));
  return { r: mix(fg.r, bg.r), g: mix(fg.g, bg.g), b: mix(fg.b, bg.b), a: 1 };
}

/** WCAG relative luminance. */
function luminance({ r, g, b }) {
  const channel = (value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio. */
function contrast(fg, bg) {
  const foreground = fg.a < 1 ? composite(fg, bg) : fg;
  const a = luminance(foreground);
  const b = luminance(bg);
  const [light, dark] = a > b ? [a, b] : [b, a];
  return (light + 0.05) / (dark + 0.05);
}

/**
 * Every text pair the interface composes, declared once.
 * `surface` must be opaque; `ink` may be translucent and is composited over it.
 */
const TEXT_PAIRS = [
  // Ink ramp on each surface
  ['ink-950', 'paper'],
  ['ink-950', 'paper-alt'],
  ['ink-950', 'canvas'],
  ['ink-900', 'paper'],
  ['ink-900', 'paper-alt'],
  ['ink-800', 'paper'],
  ['ink-800', 'paper-alt'],
  ['ink-600', 'paper'],
  ['ink-600', 'paper-alt'],
  ['ink-600', 'canvas'],
  ['ink-500', 'paper'],
  ['ink-500', 'paper-alt'],
  ['ink-500', 'canvas'],
  // Money in / money out / attention / information, each on paper and on its tint
  ['credit', 'paper'],
  ['credit', 'credit-tint'],
  ['credit-strong', 'paper'],
  ['credit-deep', 'credit-tint'],
  ['debit', 'paper'],
  ['debit', 'debit-tint'],
  ['debit-strong', 'debit-tint'],
  ['attention', 'paper'],
  ['attention', 'attention-tint'],
  ['info', 'paper'],
  ['info', 'info-tint'],
  // Navigation rail: bone type on ink stock
  ['rail-text', 'rail'],
  ['rail-text', 'rail-alt'],
  ['rail-text-muted', 'rail'],
  ['rail-text-muted', 'rail-alt'],
  // Inverted: the only inks that sit on a filled control
  ['paper', 'ink-950'],
  ['paper', 'credit'],
  ['paper', 'credit-strong'],
  ['paper', 'debit-strong'],
  ['ink-950', 'credit-tint'],
];

/** Non-text boundaries and indicators that must reach 3:1 (WCAG 1.4.11). */
const UI_PAIRS = [
  ['rule-strong', 'paper'],
  ['rule-strong', 'paper-alt'],
  ['rule-strong', 'canvas'],
  ['ink-500', 'paper'],
  ['credit', 'paper'],
  ['credit', 'credit-tint'],
  ['debit', 'debit-tint'],
  ['attention', 'attention-tint'],
  ['info', 'info-tint'],
  ['rail-text-muted', 'rail'],
  ['focus', 'paper'],
  ['focus', 'canvas'],
  ['focus-on-rail', 'rail'],
];

const TEXT_MIN = 4.5;
const UI_MIN = 3;

const rows = [];
let failures = 0;

function evaluate(kind, inkName, surfaceName, min) {
  const ink = parseColor(token(inkName));
  const surface = parseColor(token(surfaceName));
  if (surface.a !== 1) throw new Error(`surface --${surfaceName} must be opaque`);
  const ratio = contrast(ink, surface);
  const ok = ratio >= min;
  if (!ok) failures += 1;
  rows.push({ kind, inkName, surfaceName, ratio, min, ok });
}

for (const [inkName, surfaceName] of TEXT_PAIRS) evaluate('text', inkName, surfaceName, TEXT_MIN);
for (const [inkName, surfaceName] of UI_PAIRS) evaluate('ui', inkName, surfaceName, UI_MIN);

// Category hues: each fills a swatch, a donut segment and a bar, and each sits on
// the paper surface inside a legend row.
const paper = parseColor(token('paper'));
for (const { name, hex } of categoryColors) {
  const ratio = contrast(parseColor(hex), paper);
  const ok = ratio >= UI_MIN;
  if (!ok) failures += 1;
  rows.push({ kind: 'cat', inkName: name, surfaceName: 'paper', ratio, min: UI_MIN, ok });
}

const pad = (value, width) => String(value).padEnd(width);
for (const row of rows) {
  const mark = row.ok ? 'ok  ' : 'FAIL';
  process.stdout.write(
    `${mark} ${pad(row.kind, 4)} ${pad(row.inkName, 18)} on ${pad(row.surfaceName, 12)} ` +
      `${row.ratio.toFixed(2).padStart(6)}:1 (min ${row.min})\n`,
  );
}

const group = (kind) => rows.filter((row) => row.kind === kind);
const lowest = (set) => set.reduce((worst, row) => (row.ratio < worst.ratio ? row : worst), set[0]);
const textRows = group('text');
const uiRows = group('ui');
const catRows = group('cat');
const worstText = lowest(textRows);
const worstUi = lowest(uiRows);
const worstCat = lowest(catRows);

process.stdout.write(
  `\n${rows.length} pairs · ${textRows.length} text · ${uiRows.length} UI · ${catRows.length} category\n` +
    `lowest text     ${worstText.ratio.toFixed(2)}:1 (${worstText.inkName} on ${worstText.surfaceName})\n` +
    `lowest UI       ${worstUi.ratio.toFixed(2)}:1 (${worstUi.inkName} on ${worstUi.surfaceName})\n` +
    `lowest category ${worstCat.ratio.toFixed(2)}:1 (${worstCat.inkName})\n`,
);

if (failures > 0) {
  process.exitCode = 1;
  process.stdout.write(`\n${failures} pair(s) below threshold\n`);
}
