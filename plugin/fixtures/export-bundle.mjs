// Writes the eight files of a Prescription for a saved project, exactly as the Studio's Export does: node plugin/fixtures/export-bundle.mjs <project.json> <folder>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { loadStudio } from '../scripts/studio.mjs';

const [projectPath, folder] = process.argv.slice(2);
if (!projectPath || !folder) { console.error('Use: node plugin/fixtures/export-bundle.mjs <project.json> <folder>'); process.exit(2); }
const studio = await loadStudio();
let code = 0;
try {
  const parsed = studio.core.parseProject(JSON.parse(readFileSync(resolve(projectPath), 'utf8')));
  const result = parsed.ok ? studio.core.exportPrescription(parsed.project, studio.context) : { ok: false, errors: [{ path: projectPath, message: parsed.error }] };
  if (!result.ok) { console.error(JSON.stringify(result.errors)); code = 1; }
  else { mkdirSync(resolve(folder), { recursive: true }); for (const file of result.value.files) writeFileSync(join(resolve(folder), file.path), file.text); }
} finally { await studio.close(); }
process.exit(code);
