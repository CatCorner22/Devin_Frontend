import { z } from 'zod';
import { tokensToCss } from '../tokens.js';
import { EXPORT_PATHS, type ExportIssue, type PrescriptionBundle } from './types.js';
import { SHADCN_ROLES } from './shadcn.js';

const bundleSchema = z.strictObject({ formatVersion: z.literal(1), files: z.array(z.strictObject({ path: z.enum(EXPORT_PATHS), mediaType: z.enum(['text/markdown', 'text/css', 'application/json', 'text/html']), text: z.string().min(1) })).length(EXPORT_PATHS.length) });
const extensionSchema = z.strictObject({ formatVersion: z.literal(1), theme: z.enum(['light', 'dark']), css: z.record(z.string(), z.string()) });

export function validateBundle(bundle: PrescriptionBundle): readonly ExportIssue[] {
  const shape = bundleSchema.safeParse(bundle);
  if (!shape.success) return shape.error.issues.map((issue) => ({ code: 'bundle-shape', path: issue.path.join('.'), message: issue.message }));
  const errors: ExportIssue[] = [];
  const fail = (path: string, message: string) => errors.push({ code: 'bundle-content', path, message });
  const files = new Map(bundle.files.map((file) => [file.path, file]));
  if (files.size !== EXPORT_PATHS.length) return [{ code: 'bundle-paths', path: 'files', message: 'Every approved path must occur exactly once.' }];
  for (const file of bundle.files) {
    const expected = file.path.endsWith('.json') ? 'application/json' : file.path.endsWith('.html') ? 'text/html' : file.path.endsWith('.css') ? 'text/css' : 'text/markdown';
    if (file.mediaType !== expected) fail(file.path, 'The file media type does not match its path.');
  }
  try {
    const dtcg = JSON.parse(files.get('tokens.json')!.text);
    const { css, theme } = extensionSchema.parse(dtcg.$extensions?.['com.refraction']);
    if (!Object.keys(css).length || tokensToCss(css) !== files.get('tokens.css')!.text) fail('tokens.css', 'CSS must equal the complete exact token map.');
    const shadcn = JSON.parse(files.get('shadcn-theme.json')!.text);
    if (shadcn.type !== 'registry:theme' || !shadcn.cssVars?.[theme] || shadcn.cssVars?.[theme === 'light' ? 'dark' : 'light']) fail('shadcn-theme.json', 'Export exactly the selected mode.');
    for (const [role, token] of Object.entries(SHADCN_ROLES)) if (shadcn.cssVars?.[theme]?.[role] !== css[token]) fail('shadcn-theme.json', `The ${role} role must equal ${token}.`);
    if (shadcn.cssVars?.theme?.radius !== css['--radius-control'] || shadcn.cssVars?.theme?.['font-sans'] !== css['--font-body']) fail('shadcn-theme.json', 'Font and radius must match the exact tokens.');
  } catch (error) { fail('tokens.json', error instanceof Error ? error.message : 'Invalid JSON token data.'); }
  for (const path of ['mockup.html', 'contact.html'] as const) if (/<script\b|<[^>]*\son\w+\s*=|<[^>]*(?:src|href)="(?:https?:)?\/\//i.test(files.get(path)!.text)) fail(path, 'Reference HTML must have no scripts, event handlers or remote resources.');
  if (!files.get('DESIGN.md')!.text.startsWith('---\n')) fail('DESIGN.md', 'DESIGN.md must start with its pinned front matter.');
  return errors;
}
