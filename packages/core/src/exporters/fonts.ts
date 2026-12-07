import { FONTS } from '../params.js';
import { jsonBlock } from './content.js';
import type { ExportModel } from './types.js';

export function fontRules(model: ExportModel): string {
  return model.fonts.map((font) => `@font-face{font-family:${FONTS[font.id].stack.split(',')[0]};src:url("${font.woff2DataUrl}") format("woff2");font-weight:100 900;font-style:normal;font-display:block}`).join('\n');
}

export function renderFontNotes(model: ExportModel): string {
  return `# Fonts\n\nThe HTML references embed selected licensed Latin WOFF2 faces and work offline. For a build, self-host the same pinned font assets; no remote font service is required. Each asset below names its npm package, exact version and the file inside that package (for example, package @fontsource-variable/manrope, file files/manrope-latin-wght-normal.woff2). A font listed under selected with no asset is a device font and needs no file. Device fonts and fallback glyphs vary by device. Embedded Latin faces do not promise coverage of every writing system. Preserve every copyright notice and the full license below. Do not rename a Reserved Font Name contrary to its license.\n${jsonBlock({ selected: [...new Set([model.params.fontHeading, model.params.fontBody, ...(model.params.numerals === 'mono' ? ['jetbrains-mono'] : [])])], assets: model.fonts.map(({ woff2DataUrl: _data, ...notes }) => ({ ...notes, npmPackage: `@fontsource-variable/${notes.id}`, file: `files/${notes.id}-latin-wght-normal.woff2` })) })}`;
}
