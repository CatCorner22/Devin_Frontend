import { expect, it } from 'vitest';
import { createProject, exportPrescription, validateBundle, type ExportPath, type PrescriptionBundle } from '../src/index.js';
import { SHADCN_ROLES } from '../src/exporters/shadcn.js';
import { exportContext, exportFixtures } from './export-fixtures.js';

const bundle = (project = exportFixtures().plain!): PrescriptionBundle => {
  const result = exportPrescription(project, exportContext);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.value;
};
const text = (b: PrescriptionBundle, path: ExportPath): string => b.files.find((f) => f.path === path)!.text;
const edit = (b: PrescriptionBundle, path: ExportPath, change: (text: string) => string): PrescriptionBundle => ({ ...b, files: b.files.map((f) => (f.path === path ? { ...f, text: change(f.text) } : f)) });
const editJson = (b: PrescriptionBundle, path: ExportPath, change: (json: any) => void): PrescriptionBundle => edit(b, path, (t) => { const json = JSON.parse(t); change(json); return JSON.stringify(json, null, 2) + '\n'; });
const issues = (b: PrescriptionBundle): string[] => validateBundle(b).map((issue) => `${issue.path}: ${issue.message}`);

it('accepts the unmodified bundle', () => { expect(issues(bundle())).toEqual([]); });

it('rejects a typed token that disagrees with the exact CSS map (M6G-D-1)', () => {
  const magenta = editJson(bundle(), 'tokens.json', (j) => { j.tokens.action.$value = { colorSpace: 'srgb', components: [1, 0, 1], alpha: 1 }; });
  expect(issues(magenta)).toEqual(['tokens.json: The typed token action must equal --action in the exact CSS map.']);
});

it('rejects a missing, an added and a retyped typed token (M6G-D-1, M6G-D-5)', () => {
  expect(issues(editJson(bundle(), 'tokens.json', (j) => { delete j.tokens['space-16']; }))).toEqual(['tokens.json: The typed token space-16 is missing.']);
  expect(issues(editJson(bundle(), 'tokens.json', (j) => { j.tokens.pending = { $type: 'boolean', $value: true }; }))).toEqual(['tokens.json: The typed token pending has no exact CSS value.']);
  expect(issues(editJson(bundle(), 'tokens.json', (j) => { j.tokens['space-16'].$type = 'number'; }))).toHaveLength(1);
  expect(issues(editJson(bundle(), 'tokens.json', (j) => { j.extra = { pending: { $type: 'boolean', $value: true } }; }))).toEqual(['tokens.json: Only the tokens group and the Refraction extension are approved.']);
  expect(issues(editJson(bundle(), 'tokens.json', (j) => { j.tokens = {}; })).length).toBeGreaterThan(50);
});

it('checks every typed token of the bundle, one at a time', () => {
  const original = bundle();
  const names = Object.keys(JSON.parse(text(original, 'tokens.json')).tokens);
  expect(names.length).toBeGreaterThan(50);
  for (const name of names) expect(issues(editJson(original, 'tokens.json', (j) => { delete j.tokens[name]; })), name).toEqual([`tokens.json: The typed token ${name} is missing.`]);
});

it.each(Object.keys(SHADCN_ROLES))('rejects a changed shadcn %s role by name (M6G-D-7)', (role) => {
  const original = bundle();
  const theme = JSON.parse(text(original, 'tokens.json')).$extensions['com.refraction'].theme;
  const changed = editJson(original, 'shadcn-theme.json', (j) => { j.cssVars[theme][role] = '#ff00ff'; });
  expect(issues(changed)).toEqual([`shadcn-theme.json: The ${role} role must equal ${SHADCN_ROLES[role as keyof typeof SHADCN_ROLES]}.`]);
});

it('reports malformed JSON against the file that holds it (M6G-D-12)', () => {
  expect(issues(edit(bundle(), 'shadcn-theme.json', () => '{')).map((line) => line.split(':')[0])).toEqual(['shadcn-theme.json']);
  expect(issues(edit(bundle(), 'tokens.json', () => '{')).map((line) => line.split(':')[0])).toEqual(['tokens.json']);
});

it('keeps a typed token for a number that prints with an exponent (M6G-S-5)', () => {
  const project = createProject();
  project.params.radius = project.base.radius = 1e-7;
  project.params.borderWeight = project.base.borderWeight = 1e-9;
  const tokens = JSON.parse(text(bundle(project), 'tokens.json'));
  expect(tokens.$extensions['com.refraction'].css['--radius-control']).toBe('1e-7px');
  expect(tokens.tokens['radius-control']).toEqual({ $type: 'dimension', $value: { value: 1e-7, unit: 'px' } });
  expect(tokens.tokens['border-w'].$type).toBe('dimension');
});
