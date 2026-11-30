import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import Ajv from 'ajv';
import { defineConfig, parse } from '@terrazzo/parser';
import { z } from 'zod';
import { createServer } from 'vite';

const schemaUrl = new URL('../docs/reference/shadcn-registry-item.schema.json', import.meta.url);
export const SCHEMA_SHA256 = 'cdf0fba75a26ebf594018264eff2d55407ec14deb3071d0fce0e2b20848e5d44';
const schemaText = readFileSync(schemaUrl, 'utf8');
if (createHash('sha256').update(schemaText).digest('hex') !== SCHEMA_SHA256) throw new Error('The pinned shadcn schema hash changed.');
const ajv = new Ajv({ allErrors: true, strict: true, strictRequired: false });
const draft7 = JSON.parse(readFileSync(new URL('../node_modules/ajv/dist/refs/json-schema-draft-07.json', import.meta.url), 'utf8'));
ajv.addMetaSchema({ ...draft7, $id: 'https://json-schema.org/draft-07/schema' });
const themeSchema = ajv.compile(JSON.parse(schemaText));
const dtcgTypes = new Set(['color', 'dimension', 'fontFamily', 'fontWeight', 'number', 'duration', 'cubicBezier']);
const tokenConfig = defineConfig({}, { cwd: new URL('file:///refraction/') });

export async function validateTokens(text) {
  const document = JSON.parse(text);
  for (const [key, token] of Object.entries(document.tokens ?? {})) {
    if (!dtcgTypes.has(token.$type)) throw new Error(`${key}: not an approved DTCG 2025.10 token type.`);
  }
  const result = await parse({ filename: new URL('file:///refraction/tokens.json'), src: text }, { config: tokenConfig, req: async () => { throw new Error('Remote or filesystem token references are not permitted.'); } });
  if (Object.keys(result.tokens).length === 0) throw new Error('The token validator found no tokens.');
  return result;
}

const spec = readFileSync(new URL('../docs/reference/design-md-0.4.0.spec.md', import.meta.url));
if (createHash('sha256').update(spec).digest('hex') !== '8f297a7bd38cf08bde06c96f5eea2ebfcd9930a8bc1dfe964f8e8dec894e691a') throw new Error('The pinned DESIGN.md spec hash changed.');
const dimension = z.string().regex(/^-?(?:\d+\.?\d*|\.\d+)(?:px|em|rem)$/);
const typography = z.strictObject({ fontFamily: z.string().min(1), fontSize: dimension, fontWeight: z.number().min(1).max(1000).optional(), lineHeight: z.union([dimension, z.number().positive()]).optional() });
const designShape = z.strictObject({
  version: z.literal('alpha'), name: z.string().min(1),
  colors: z.strictObject({ primary: z.string(), background: z.string(), foreground: z.string(), secondary: z.string(), accent: z.string() }),
  typography: z.strictObject({ heading: typography, body: typography }),
  rounded: z.strictObject({ control: dimension, surface: dimension }),
  spacing: z.strictObject({ sm: dimension, md: dimension, lg: dimension }),
  components: z.record(z.string(), z.record(z.string(), z.string().min(1))),
});
const bindings = {
  'colors.primary': 'action', 'colors.background': 'bg', 'colors.foreground': 'text', 'colors.secondary': 'surface-2', 'colors.accent': 'accent',
  'typography.heading.fontFamily': 'font-heading', 'typography.heading.fontSize': 'text-2xl', 'typography.heading.fontWeight': 'heading-weight',
  'typography.body.fontFamily': 'font-body', 'typography.body.fontSize': 'text-base', 'typography.body.lineHeight': 'leading-body',
  'rounded.control': 'radius-control', 'rounded.surface': 'radius-surface', 'spacing.sm': 'space-2', 'spacing.md': 'space-4', 'spacing.lg': 'space-8',
};
const sections = ['Overview', 'Colors', 'Typography', 'Layout', 'Elevation & Depth', 'Shapes', 'Components', "Do's and Don'ts"];
const atPath = (object, path) => path.split('.').reduce((value, key) => value && Object.hasOwn(value, key) ? value[key] : undefined, object);

// This validates Refraction's JSON-as-YAML profile, not arbitrary DESIGN.md or YAML.
export function validateDesign(text, tokensText) {
  const front = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  if (!front) throw new Error('DESIGN.md: missing delimited front matter.');
  const design = designShape.parse(JSON.parse(front[1]));
  const tokens = JSON.parse(tokensText);
  const css = tokens.$extensions?.['com.refraction']?.css;
  for (const [path, token] of Object.entries(bindings)) {
    if (!Object.hasOwn(tokens.tokens ?? {}, token)) throw new Error(`DESIGN.md: ${path} has no tokens.json token ${token}.`);
    const actual = atPath(design, path);
    if (String(actual) !== css?.[`--${token}`]) throw new Error(`DESIGN.md: ${path} differs from tokens.json.`);
  }
  const resolve = (path, visited = new Set()) => {
    if (visited.has(path)) throw new Error(`DESIGN.md: cyclic reference ${path}.`);
    visited.add(path);
    const value = atPath(design, path);
    if (value === undefined) throw new Error(`DESIGN.md: unresolved reference ${path}.`);
    const ref = typeof value === 'string' && /^\{([^{}]+)\}$/.exec(value);
    if (ref) return resolve(ref[1], visited);
    if (!bindings[path]) throw new Error(`DESIGN.md: reference ${path} has no tokens.json binding.`);
    return value;
  };
  for (const component of Object.values(design.components)) for (const value of Object.values(component)) {
    const ref = /^\{([^{}]+)\}$/.exec(value);
    if (!ref) throw new Error('DESIGN.md: component values must reference bound tokens.');
    resolve(ref[1]);
  }
  let fence;
  const headings = [];
  for (const line of text.slice(front[0].length).split(/\r?\n/)) {
    const marker = /^(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker) { if (!fence) fence = marker; else if (marker[0] === fence[0] && marker.length >= fence.length) fence = undefined; continue; }
    if (!fence && /^## /.test(line)) headings.push(line.slice(3).trim());
  }
  if (fence || JSON.stringify(headings) !== JSON.stringify(sections)) throw new Error('DESIGN.md: required sections are missing, duplicated or out of order, or a fence is unclosed.');
  return design;
}

export function validateTheme(text) {
  if (!themeSchema(JSON.parse(text))) throw new Error(`shadcn: ${JSON.stringify(themeSchema.errors)}`);
}

export async function runExportValidation() {
  const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { exportContext, exportFixtures } = await server.ssrLoadModule('/packages/core/test/export-fixtures.ts');
    const { exportPrescription } = await server.ssrLoadModule('/packages/core/src/index.ts');
    let checked = 0;
    let firstTokens;
    for (const [name, project] of Object.entries(exportFixtures())) {
      const exported = exportPrescription(project, exportContext);
      if (!exported.ok) throw new Error(JSON.stringify(exported.errors));
      const files = Object.fromEntries(exported.value.files.map((file) => [file.path, file.text]));
      firstTokens ??= files['tokens.json'];
      await validateTokens(files['tokens.json']);
      validateDesign(files['DESIGN.md'], files['tokens.json']);
      validateTheme(files['shadcn-theme.json']);
      console.log(`PASS ${name}: DTCG, DESIGN.md, shadcn and core cross-file checks`);
      checked++;
      for (const corrupt of [
        files['DESIGN.md'].replace('"primary":', '"wrong":'),
        files['DESIGN.md'].replace('## Colors', '## Missing'),
        files['DESIGN.md'].replace('## Colors', '## TEMP').replace('## Typography', '## Colors').replace('## TEMP', '## Typography'),
        files['DESIGN.md'].replace('{colors.primary}', '{colors.missing}'),
      ]) {
        let rejected = false;
        try { validateDesign(corrupt, files['tokens.json']); } catch { rejected = true; }
        if (!rejected) throw new Error('Our DESIGN.md validator accepted a corrupt generated fixture.');
      }
      for (const name of ['shape', 'section', 'order', 'reference']) {
        const corrupt = readFileSync(new URL(`../packages/core/test/fixtures/export-invalid/bad-DESIGN-${name}.md`, import.meta.url), 'utf8');
        let rejected = false;
        try { validateDesign(corrupt, files['tokens.json']); } catch { rejected = true; }
        if (!rejected) throw new Error(`Our DESIGN.md validator accepted the corrupt ${name} fixture.`);
      }
      const missingToken = JSON.parse(files['tokens.json']);
      delete missingToken.tokens.action;
      let rejected = false;
      try { validateDesign(files['DESIGN.md'], JSON.stringify(missingToken)); } catch { rejected = true; }
      if (!rejected) throw new Error('Our DESIGN.md validator accepted a dangling tokens.json reference.');
    }
    if (!checked) throw new Error('No export fixtures were validated.');
    for (const [file, validate] of [['bad-tokens.json', validateTokens], ['bad-DESIGN.md', validateDesign], ['bad-shadcn-theme.json', validateTheme]]) {
      const corrupt = readFileSync(new URL(`../packages/core/test/fixtures/export-invalid/${file}`, import.meta.url), 'utf8');
      let rejected = false;
      try { await validate(corrupt, firstTokens); }
      catch (error) { rejected = true; console.log(`EXPECTED REJECTION ${file}: ${error.message}`); }
      if (!rejected) throw new Error(`The validator accepted ${file}.`);
    }
    console.log(`Export validators: ${checked} bundles passed; all 7 corrupt files and 10 corrupt DESIGN/token combinations rejected. DESIGN.md validator is ours, not independent.`);
  } finally { await server.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runExportValidation().catch((error) => { console.error(error); process.exitCode = 1; });
}
