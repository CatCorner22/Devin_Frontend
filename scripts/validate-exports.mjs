import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';
import Ajv from 'ajv';
import { defineConfig, parse } from '@terrazzo/parser';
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

/** Every `$type` in the document, wherever it sits. */
function typesIn(value, found = []) {
  if (value && typeof value === 'object') for (const [key, inner] of Object.entries(value)) { if (key === '$type') found.push(inner); else if (key !== '$value' && key !== '$extensions') typesIn(inner, found); }
  return found;
}

export async function validateTokens(text, _tokensText, core) {
  const document = JSON.parse(text);
  const result = await parse({ filename: new URL('file:///refraction/tokens.json'), src: text }, { config: tokenConfig, req: async () => { throw new Error('Remote or filesystem token references are not permitted.'); } });
  if (Object.keys(document).sort().join() !== '$extensions,tokens') throw new Error('tokens.json: only the tokens group and $extensions are approved.');
  for (const type of typesIn(document)) if (!dtcgTypes.has(type)) throw new Error(`tokens.json: ${type} is not an approved DTCG 2025.10 token type.`);
  const css = document.$extensions?.['com.refraction']?.css;
  if (!css || typeof css !== 'object') throw new Error('tokens.json: the exact CSS map is missing.');
  // Every typed token must be the one the exact CSS map determines: none changed, none missing, none added.
  const expected = core.typedTokens(css);
  const names = new Set([...Object.keys(expected), ...Object.keys(document.tokens ?? {})]);
  for (const name of names) if (!isDeepStrictEqual(document.tokens?.[name], JSON.parse(JSON.stringify(expected[name] ?? null)))) throw new Error(`tokens.json: the typed token ${name} differs from --${name} in the exact CSS map.`);
  if (Object.keys(result.tokens).length !== names.size || names.size === 0) throw new Error('tokens.json: the DTCG parser and the exact CSS map disagree on the number of tokens.');
  return result;
}

const spec = readFileSync(new URL('../docs/reference/design-md-0.4.0.spec.md', import.meta.url));
if (createHash('sha256').update(spec).digest('hex') !== '8f297a7bd38cf08bde06c96f5eea2ebfcd9930a8bc1dfe964f8e8dec894e691a') throw new Error('The pinned DESIGN.md spec hash changed.');

// This validates Refraction's JSON-as-YAML profile, not arbitrary DESIGN.md or YAML. The rules live in the core
// (packages/core/src/exporters/checks.ts) so the Studio's own export applies the same ones.
export function validateDesign(text, tokensText, core) {
  const css = JSON.parse(tokensText).$extensions?.['com.refraction']?.css;
  if (!css) throw new Error('DESIGN.md: tokens.json has no exact CSS map.');
  const problems = core.designProblems(text, css);
  if (problems.length) throw new Error(problems.join(' '));
}

export async function validateTheme(text) {
  if (!themeSchema(JSON.parse(text))) throw new Error(`shadcn: ${JSON.stringify(themeSchema.errors)}`);
}

const invalidDir = new URL('../packages/core/test/fixtures/export-invalid/', import.meta.url);
/** The committed corrupt files. A file that is removed or renamed fails the run instead of quietly lowering a count. */
export const INVALID_FIXTURES = ['bad-DESIGN-comment.md', 'bad-DESIGN-order.md', 'bad-DESIGN-reference.md', 'bad-DESIGN-section.md', 'bad-DESIGN-shape.md', 'bad-DESIGN.md', 'bad-shadcn-theme.json', 'bad-tokens-root.json', 'bad-tokens.json'];

/** Corruptions made from a sound bundle. Each must change its file and must be rejected. */
const GENERATED = [
  ['DESIGN.md', 'renamed color', (f) => f['DESIGN.md'].replace('"primary":', '"wrong":')],
  ['DESIGN.md', 'missing section', (f) => f['DESIGN.md'].replace('## Colors', '## Missing')],
  ['DESIGN.md', 'sections out of order', (f) => f['DESIGN.md'].replace('## Colors', '## TEMP').replace('## Typography', '## Colors').replace('## TEMP', '## Typography')],
  ['DESIGN.md', 'dangling reference', (f) => f['DESIGN.md'].replace('{colors.button-text}', '{colors.missing}')],
  ['DESIGN.md', 'section inside a comment', (f) => f['DESIGN.md'].replace('## Colors\n', '<!--\n## Colors\n-->\n')],
  ['DESIGN.md', 'empty components', (f) => f['DESIGN.md'].replace(/"components": \{[\s\S]*?\n  \}\n/, '"components": {}\n')],
  ['DESIGN.md', 'button bound to spacing', (f) => f['DESIGN.md'].replace('"textColor": "{colors.button-text}"', '"textColor": "{spacing.sm}"')],
  ['DESIGN.md', 'changed color value', (f) => f['DESIGN.md'].replace(/"primary": "#[\da-f]{6}"/, '"primary": "#ff00ff"')],
  ['tokens.json', 'typed color differs from CSS', (f) => edit(f['tokens.json'], (j) => { j.tokens.action.$value.components = [1, 0, 1]; })],
  ['tokens.json', 'typed token deleted', (f) => edit(f['tokens.json'], (j) => { delete j.tokens['space-16']; })],
  ['tokens.json', 'typed token added', (f) => edit(f['tokens.json'], (j) => { j.tokens.extra = { $type: 'number', $value: 1 }; })],
  ['tokens.json', 'empty tokens group with a root token', (f) => edit(f['tokens.json'], (j) => { j.tokens = {}; j.pending = { $type: 'boolean', $value: true }; })],
  ['tokens.json', 'unsupported type', (f) => edit(f['tokens.json'], (j) => { j.tokens.action.$type = 'boolean'; })],
  ['tokens.json', 'CSS map removed', (f) => edit(f['tokens.json'], (j) => { delete j.$extensions; })],
  ['shadcn-theme.json', 'wrong registry type', (f) => edit(f['shadcn-theme.json'], (j) => { j.type = 'registry:nothing'; })],
];
export const GENERATED_KINDS = GENERATED.length;
const edit = (text, change) => { const json = JSON.parse(text); change(json); return JSON.stringify(json, null, 2) + '\n'; };

export async function runExportValidation() {
  const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { exportContext, exportFixtures } = await server.ssrLoadModule('/packages/core/test/export-fixtures.ts');
    const { exportPrescription } = await server.ssrLoadModule('/packages/core/src/index.ts');
    const core = { ...(await server.ssrLoadModule('/packages/core/src/exporters/checks.ts')), ...(await server.ssrLoadModule('/packages/core/src/exporters/dtcg.ts')) };
    const validators = { 'tokens.json': validateTokens, 'DESIGN.md': validateDesign, 'shadcn-theme.json': validateTheme };
    const rejects = async (path, text, tokensText) => { try { await validators[path](text, tokensText, core); return null; } catch (error) { return error.message; } };
    let checked = 0;
    let generated = 0;
    let firstTokens;
    for (const [name, project] of Object.entries(exportFixtures())) {
      const exported = exportPrescription(project, exportContext);
      if (!exported.ok) throw new Error(JSON.stringify(exported.errors));
      const files = Object.fromEntries(exported.value.files.map((file) => [file.path, file.text]));
      firstTokens ??= files['tokens.json'];
      for (const path of Object.keys(validators)) await validators[path](files[path], files['tokens.json'], core);
      console.log(`PASS ${name}: DTCG, DESIGN.md, shadcn and core cross-file checks`);
      checked++;
      for (const [path, label, corrupt] of GENERATED) {
        const text = corrupt(files);
        if (text === files[path]) throw new Error(`The corruption "${label}" did not change ${path} of ${name}.`);
        if (await rejects(path, text, files['tokens.json']) === null) throw new Error(`A validator accepted ${path} of ${name} with: ${label}.`);
        generated++;
      }
    }
    if (!checked) throw new Error('No export fixtures were validated.');
    const present = readdirSync(invalidDir).sort();
    if (JSON.stringify(present) !== JSON.stringify(INVALID_FIXTURES)) throw new Error(`The committed corrupt files changed: expected ${INVALID_FIXTURES.join(', ')}; found ${present.join(', ')}.`);
    for (const file of INVALID_FIXTURES) {
      const path = file.includes('DESIGN') ? 'DESIGN.md' : file.includes('tokens') ? 'tokens.json' : 'shadcn-theme.json';
      const message = await rejects(path, readFileSync(new URL(file, invalidDir), 'utf8'), firstTokens);
      if (message === null) throw new Error(`The validator accepted ${file}.`);
      console.log(`EXPECTED REJECTION ${file}: ${message}`);
    }
    console.log(`Export validators: ${checked} bundles passed; ${INVALID_FIXTURES.length} of ${INVALID_FIXTURES.length} committed corrupt files and ${generated} of ${checked * GENERATED.length} generated corruptions rejected. The DESIGN.md validator and the typed-token comparison use the exporter's own code, so they are not independent checks; the token parser and the theme schema are outside code.`);
    return { checked, committed: INVALID_FIXTURES.length, generated, generatedKinds: GENERATED.length };
  } finally { await server.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runExportValidation().catch((error) => { console.error(error); process.exitCode = 1; });
}
