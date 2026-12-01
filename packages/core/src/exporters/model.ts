import { effectiveParams, parseProject, type Project } from '../engine.js';
import { FONTS, type FontId } from '../params.js';
import { deriveTokens } from '../tokens.js';
import { craftFor, FLOORS } from '../catalog/craftFloors.js';
import type { ExportContext, ExportModel, ExportResult } from './types.js';

export function buildExportModel(project: Project, context: ExportContext): ExportResult<ExportModel> {
  try {
    const parsed = parseProject(JSON.parse(JSON.stringify(project)));
    if (!parsed.ok) return { ok: false, errors: [{ code: 'project', path: 'project', message: parsed.error }] };
    const snapshot = parsed.project;
    const params = effectiveParams(snapshot);
    const ids = [...new Set<FontId>([params.fontHeading, params.fontBody, ...(params.numerals === 'mono' ? ['jetbrains-mono' as const] : [])])];
    const fonts = [];
    for (const id of ids.filter((id) => FONTS[id].license !== null)) {
      const assets = context.fonts.filter((font) => font.id === id);
      const asset = assets[0];
      if (assets.length !== 1 || !asset || !/^data:font\/woff2;base64,[A-Za-z0-9+/]+={0,2}$/.test(asset.woff2DataUrl) || !asset.licenseText.trim() || !/^\d+\.\d+\.\d+$/.test(asset.version) || !/^https:\/\/[A-Za-z0-9./_-]+$/.test(asset.sourceUrl)) {
        return { ok: false, errors: [{ code: 'font', path: `fonts.${id}`, message: 'Supply one trusted local WOFF2 asset, exact package version, source URL and full copyright/license text for this font.' }] };
      }
      fonts.push({ ...asset });
    }
    return { ok: true, value: { project: snapshot, params, tokens: deriveTokens(params, snapshot.a11y), fonts, craft: craftFor(snapshot), floors: FLOORS }, warnings: parsed.notes.map((message) => ({ code: 'project-note', path: 'project', message })) };
  } catch (error) {
    return { ok: false, errors: [{ code: 'input', path: 'project', message: error instanceof Error ? error.message : 'Cannot read this project or its font assets.' }] };
  }
}
