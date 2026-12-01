import type { Project } from '../engine.js';
import type { DesignParams, FontId } from '../params.js';
import type { DerivedTokens } from '../tokens.js';
import type { CatalogEntry } from '../catalog/craftFloors.js';

export const EXPORT_PATHS = ['PRESCRIPTION.md', 'DESIGN.md', 'tokens.json', 'tokens.css', 'shadcn-theme.json', 'mockup.html', 'contact.html', 'FONTS.md'] as const;
export type ExportPath = typeof EXPORT_PATHS[number];
export type ExportIssue = { code: string; path: string; message: string };
export type ExportResult<T> = { ok: true; value: T; warnings: readonly ExportIssue[] } | { ok: false; errors: readonly ExportIssue[] };
export type ExportFile = { path: ExportPath; mediaType: string; text: string };
export type PrescriptionBundle = { formatVersion: 1; files: readonly ExportFile[] };
export type FontAsset = { id: FontId; woff2DataUrl: string; licenseText: string; version: string; sourceUrl: string };
export type ExportContext = { fonts: readonly FontAsset[] };
export type ExportModel = {
  project: Project;
  params: DesignParams;
  tokens: DerivedTokens;
  fonts: readonly FontAsset[];
  craft: readonly CatalogEntry[];
  floors: readonly CatalogEntry[];
};
