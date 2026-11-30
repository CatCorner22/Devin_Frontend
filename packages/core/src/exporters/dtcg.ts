import { tokensToCss } from '../tokens.js';
import type { ExportModel } from './types.js';

export type DtcgDocument = { $extensions: { 'com.refraction': { formatVersion: 1; theme: 'light' | 'dark'; css: Record<string, string> } }; tokens: Record<string, { $type: string; $value: unknown }> };

/** A CSS number, including the exponent form that JavaScript prints for very small or very large values. */
const NUM = String.raw`(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?`;

/** The typed tokens that the exact CSS map determines. The validator recomputes them, so a typed token cannot drift from, or vanish beside, its CSS value. */
export function typedTokens(css: Readonly<Record<string, string>>): DtcgDocument['tokens'] {
  const tokens: DtcgDocument['tokens'] = {};
  for (const [key, value] of Object.entries(css)) {
    let token: DtcgDocument['tokens'][string] | undefined;
    if (/^#[\da-f]{6}$/i.test(value)) {
      token = { $type: 'color', $value: { colorSpace: 'srgb', components: [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16) / 255), alpha: 1 } };
    } else if (new RegExp(`^rgb\\(\\d+ \\d+ \\d+ / ${NUM}\\)$`, 'i').test(value)) {
      const numbers = value.match(new RegExp(NUM, 'gi'))!.map(Number);
      token = { $type: 'color', $value: { colorSpace: 'srgb', components: numbers.slice(0, 3).map((n) => n / 255), alpha: numbers[3] } };
    } else if (new RegExp(`^-?${NUM}(?:px|rem)$`, 'i').test(value)) {
      token = { $type: 'dimension', $value: { value: parseFloat(value), unit: value.endsWith('rem') ? 'rem' : 'px' } };
    } else if (new RegExp(`^${NUM}ms$`, 'i').test(value)) {
      token = { $type: 'duration', $value: { value: parseFloat(value), unit: 'ms' } };
    } else if (new RegExp(`^-?${NUM}$`, 'i').test(value)) {
      token = { $type: key === '--heading-weight' ? 'fontWeight' : 'number', $value: Number(value) };
    } else if (/^--font-(heading|body|mono)$/.test(key)) {
      token = { $type: 'fontFamily', $value: value.split(',').map((family) => family.trim().replace(/^"|"$/g, '')) };
    } else if (/^cubic-bezier\(/.test(value)) {
      token = { $type: 'cubicBezier', $value: value.slice(13, -1).split(',').map(Number) };
    }
    if (token) tokens[key.slice(2)] = token;
  }
  return tokens;
}

export function toDtcg(model: ExportModel): DtcgDocument {
  return { $extensions: { 'com.refraction': { formatVersion: 1, theme: model.params.theme, css: { ...model.tokens.css } } }, tokens: typedTokens(model.tokens.css) };
}

/** tokens.css: a fixed comment naming the selected theme, then the exact token map. The comment holds no owner text. */
export function renderTokensCss(css: Readonly<Record<string, string>>, theme: 'light' | 'dark'): string {
  return `/* Refraction Prescription tokens, format version 1. Selected theme: ${theme}. The other theme is not exported. */\n${tokensToCss({ ...css })}`;
}
