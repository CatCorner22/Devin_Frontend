import { readFileSync } from 'node:fs';
import { FONTS, applyDirection, createProject, pick, setSkin, type ExportContext, type FontId, type Project } from '../src/index.js';
import { repoPath } from './helpers.js';

export const exportContext: ExportContext = { fonts: Object.keys(FONTS).filter((id) => FONTS[id as FontId].license !== null).map((id) => {
  const folder = repoPath(`node_modules/@fontsource-variable/${id}`);
  const metadata = JSON.parse(readFileSync(`${folder}/package.json`, 'utf8'));
  return { id: id as FontId, version: metadata.version as string, sourceUrl: 'https://github.com/fontsource/font-files', licenseText: readFileSync(`${folder}/LICENSE`, 'utf8'), woff2DataUrl: `data:font/woff2;base64,${readFileSync(`${folder}/files/${id}-latin-wght-normal.woff2`).toString('base64')}` };
}) };

export function exportFixtures(): Record<string, Project> {
  const plain = createProject('');
  plain.params.fontHeading = plain.base.fontHeading = 'system-sans';
  plain.params.fontBody = plain.base.fontBody = 'system-sans';
  plain.content.footerNote = '';
  let dark = applyDirection(createProject('Fixed snapshot'), 'midnight-aurora', 'lagoon-fade');
  dark = pick(dark, 'theme', 'dark', '2026-11-30T00:00:00.000Z');
  dark = setSkin(dark, null);
  dark.params.fontHeading = dark.base.fontHeading = 'system-sans';
  dark.params.fontBody = dark.base.fontBody = 'system-serif';
  dark.decisions.theme!.reason = 'Keep the owner’s reason exactly.';
  dark.overlays = ['tooltip'];
  return { plain, dark };
}
