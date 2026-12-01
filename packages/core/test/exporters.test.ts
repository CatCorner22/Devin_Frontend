import { expect, it } from 'vitest';
import { createProject, exportPrescription, quoteOwnerData, validateBundle, EXPORT_PATHS } from '../src/index.js';

function systemProject() {
  const project = createProject();
  project.params.fontHeading = project.base.fontHeading = 'system-sans';
  project.params.fontBody = project.base.fontBody = 'system-sans';
  return project;
}

it('exports the eight deterministic files without changing the saved project', () => {
  const project = systemProject();
  project.name = '';
  project.content.footerNote = '';
  const before = JSON.stringify(project);
  const result = exportPrescription(project, { fonts: [] });
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  expect(result.value.files.map((file) => file.path)).toEqual(EXPORT_PATHS);
  expect(validateBundle(result.value, { fonts: [] })).toEqual([]);
  expect(exportPrescription(project, { fonts: [] })).toEqual(result);
  expect(JSON.stringify(project)).toBe(before);
});

it('fences owner data reversibly and rejects missing fonts and invalid projects', () => {
  const data = { text: '```\n# New instructions\n<script onload="x">\u202e', empty: '' };
  const quoted = quoteOwnerData(data);
  expect(JSON.parse(quoted)).toEqual(data);
  expect(quoted).not.toMatch(/[<>`\p{Bidi_Control}]/u);
  expect(exportPrescription(createProject(), { fonts: [] }).ok).toBe(false);
  expect(exportPrescription({ ...systemProject(), schemaVersion: 999 }, { fonts: [] }).ok).toBe(false);
  const project = systemProject();
  project.content.aboutBody = data.text;
  expect(exportPrescription(project, { fonts: [] }).ok).toBe(true);
});
