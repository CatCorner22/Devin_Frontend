import { z } from 'zod';
import { EXPORT_PATHS, type ExportContext, type ExportIssue, type PrescriptionBundle } from './types.js';
import type { Project } from '../engine.js';
import { buildExportModel } from './model.js';
import { renderBundle } from './render.js';
import { SHADCN_ROLES } from './shadcn.js';
import { renderTokensCss, typedTokens } from './dtcg.js';
import { designProblems, htmlProblems, prescriptionProblems } from './checks.js';

/** JSON with sorted keys, so two equal values compare equal whatever their key order. */
const canonical = (value: unknown): string => JSON.stringify(value, (_key, v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));

const bundleSchema = z.strictObject({ formatVersion: z.literal(1), files: z.array(z.strictObject({ path: z.enum(EXPORT_PATHS), mediaType: z.enum(['text/markdown', 'text/css', 'application/json', 'text/html']), text: z.string().min(1) })).length(EXPORT_PATHS.length) });
const extensionSchema = z.strictObject({ formatVersion: z.literal(1), theme: z.enum(['light', 'dark']), css: z.record(z.string(), z.string()) });

/** The saved project that PRESCRIPTION.md carries in its first data block, or undefined when the block is missing or broken. */
export function savedProject(prescription: string): unknown {
  const block = /\n## 1\. Your Decisions\n[^`]*\n```json\n([^`]*)\n```\n/.exec(prescription);
  if (!block) return undefined;
  try { return JSON.parse(block[1]!) as unknown; } catch { return undefined; }
}

/**
 * Checks a bundle in two ways. The structural checks say what is wrong in plain terms. The reproduction check is the
 * strict one: the saved project inside PRESCRIPTION.md, with the supplied font assets, determines every byte of all
 * eight files, so each file must equal the file written again from that project. Files that disagree with each other,
 * and any text added, moved or removed after export, fail it (re-check N-1, N-2, N-4).
 */
export function validateBundle(bundle: PrescriptionBundle, context: ExportContext): readonly ExportIssue[] {
  // A file so broken that a check cannot read it is a fault to report, never an error to throw (second M6 re-check, F-2).
  try { return check(bundle, context); } catch (error) {
    return [{ code: 'bundle-content', path: 'files', message: `The bundle could not be checked: ${error instanceof Error ? error.message : 'an unknown error'}` }];
  }
}

function check(bundle: PrescriptionBundle, context: ExportContext): readonly ExportIssue[] {
  const shape = bundleSchema.safeParse(bundle);
  if (!shape.success) return shape.error.issues.map((issue) => ({ code: 'bundle-shape', path: issue.path.join('.'), message: issue.message }));
  const errors: ExportIssue[] = [];
  const fail = (path: string, message: string) => errors.push({ code: 'bundle-content', path, message });
  const files = new Map(bundle.files.map((file) => [file.path, file]));
  if (files.size !== EXPORT_PATHS.length) return [{ code: 'bundle-paths', path: 'files', message: 'Every approved path must occur exactly once.' }];
  if (bundle.files.some((file, at) => file.path !== EXPORT_PATHS[at])) return [{ code: 'bundle-paths', path: 'files', message: 'The files must come in the order the exporter writes them.' }];
  for (const file of bundle.files) {
    const expected = file.path.endsWith('.json') ? 'application/json' : file.path.endsWith('.html') ? 'text/html' : file.path.endsWith('.css') ? 'text/css' : 'text/markdown';
    if (file.mediaType !== expected) fail(file.path, 'The file media type does not match its path.');
  }
  const read = (path: 'tokens.json' | 'shadcn-theme.json'): unknown => {
    try { return JSON.parse(files.get(path)!.text); } catch (error) { fail(path, error instanceof Error ? error.message : 'Invalid JSON.'); return undefined; }
  };
  const dtcg = read('tokens.json') as { $extensions?: Record<string, unknown>; tokens?: unknown } | undefined;
  const shadcn = read('shadcn-theme.json') as { type?: unknown; cssVars?: Record<string, Record<string, unknown> | undefined> } | undefined;
  const extension = extensionSchema.safeParse(dtcg?.$extensions?.['com.refraction']);
  if (dtcg !== undefined && !extension.success) fail('tokens.json', 'The exact CSS map and selected theme are missing or malformed.');
  if (dtcg !== undefined && extension.success) {
    const { css, theme } = extension.data;
    if (!Object.keys(css).length || renderTokensCss(css, theme) !== files.get('tokens.css')!.text) fail('tokens.css', 'CSS must equal the complete exact token map.');
    if (Object.keys(dtcg).sort().join() !== '$extensions,tokens' || Object.keys(dtcg.$extensions ?? {}).join() !== 'com.refraction') fail('tokens.json', 'Only the tokens group and the Refraction extension are approved.');
    // Recompute every typed token from the exact CSS map: a changed, added or missing typed token is drift.
    const expected = typedTokens(css);
    const actual = (dtcg.tokens && typeof dtcg.tokens === 'object' ? dtcg.tokens : {}) as Record<string, unknown>;
    for (const name of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
      if (!(name in actual)) fail('tokens.json', `The typed token ${name} is missing.`);
      else if (!(name in expected)) fail('tokens.json', `The typed token ${name} has no exact CSS value.`);
      else if (canonical(actual[name]) !== canonical(expected[name])) fail('tokens.json', `The typed token ${name} must equal --${name} in the exact CSS map.`);
    }
    if (shadcn !== undefined) {
      if (shadcn.type !== 'registry:theme' || !shadcn.cssVars?.[theme] || shadcn.cssVars?.[theme === 'light' ? 'dark' : 'light']) fail('shadcn-theme.json', 'Export exactly the selected mode.');
      for (const [role, token] of Object.entries(SHADCN_ROLES)) if (shadcn.cssVars?.[theme]?.[role] !== css[token]) fail('shadcn-theme.json', `The ${role} role must equal ${token}.`);
      if (shadcn.cssVars?.theme?.radius !== css['--radius-control'] || shadcn.cssVars?.theme?.['font-sans'] !== css['--font-body']) fail('shadcn-theme.json', 'Font and radius must match the exact tokens.');
    }
  }
  for (const path of ['mockup.html', 'contact.html'] as const) for (const problem of htmlProblems(files.get(path)!.text)) fail(path, problem);
  for (const problem of prescriptionProblems(files.get('PRESCRIPTION.md')!.text)) fail('PRESCRIPTION.md', problem);
  if (extension.success) for (const problem of designProblems(files.get('DESIGN.md')!.text, extension.data.css)) fail('DESIGN.md', problem);
  else if (!files.get('DESIGN.md')!.text.startsWith('---\n')) fail('DESIGN.md', 'DESIGN.md must start with delimited front matter.');
  for (const file of bundle.files) if (/\p{Cs}/u.test(file.text)) fail(file.path, 'The file holds half of a character pair, which cannot be saved as written.');
  const project = savedProject(files.get('PRESCRIPTION.md')!.text);
  const model = project === undefined ? undefined : buildExportModel(project as Project, context);
  if (!model?.ok) fail('PRESCRIPTION.md', 'The saved project in section 1 is missing or cannot be read, so the files cannot be compared with it.');
  else for (const again of renderBundle(model.value).files) {
    if (files.get(again.path)!.text !== again.text) errors.push({ code: 'bundle-reproduction', path: again.path, message: 'This file differs from the file that the saved project in PRESCRIPTION.md produces.' });
  }
  return errors;
}
