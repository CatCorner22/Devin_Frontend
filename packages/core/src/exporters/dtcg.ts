import type { ExportModel } from './types.js';

export type DtcgDocument = { $extensions: { 'com.refraction': { formatVersion: 1; theme: 'light' | 'dark'; css: Record<string, string> } }; tokens: Record<string, { $type: string; $value: unknown }> };

export function toDtcg(model: ExportModel): DtcgDocument {
  const tokens: DtcgDocument['tokens'] = {};
  for (const [key, value] of Object.entries(model.tokens.css)) {
    let token: DtcgDocument['tokens'][string] | undefined;
    if (/^#[\da-f]{6}$/i.test(value)) {
      token = { $type: 'color', $value: { colorSpace: 'srgb', components: [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16) / 255), alpha: 1 } };
    } else if (/^rgb\(\d+ \d+ \d+ \/ [\d.]+\)$/.test(value)) {
      const numbers = value.match(/[\d.]+/g)!.map(Number);
      token = { $type: 'color', $value: { colorSpace: 'srgb', components: numbers.slice(0, 3).map((n) => n / 255), alpha: numbers[3] } };
    } else if (/^-?[\d.]+(?:px|rem)$/.test(value)) {
      token = { $type: 'dimension', $value: { value: parseFloat(value), unit: value.endsWith('rem') ? 'rem' : 'px' } };
    } else if (/^[\d.]+ms$/.test(value)) {
      token = { $type: 'duration', $value: { value: parseFloat(value), unit: 'ms' } };
    } else if (/^-?[\d.]+$/.test(value)) {
      token = { $type: key === '--heading-weight' ? 'fontWeight' : 'number', $value: Number(value) };
    } else if (/^--font-(heading|body|mono)$/.test(key)) {
      token = { $type: 'fontFamily', $value: value.split(',').map((family) => family.trim().replace(/^"|"$/g, '')) };
    } else if (/^cubic-bezier\(/.test(value)) {
      token = { $type: 'cubicBezier', $value: value.slice(13, -1).split(',').map(Number) };
    }
    if (token) tokens[key.slice(2)] = token;
  }
  return { $extensions: { 'com.refraction': { formatVersion: 1, theme: model.params.theme, css: { ...model.tokens.css } } }, tokens };
}
