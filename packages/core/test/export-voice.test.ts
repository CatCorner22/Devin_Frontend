import { expect, it } from 'vitest';
import { buildExportModel, createProject, EMPTY_BRIEF, type Voice } from '../src/index.js';
import { renderReference } from '../src/exporters/html.js';
import { renderSmallBusiness } from '../src/templates/smallBusiness.js';
import { exportContext } from './export-fixtures.js';

const voices = (['formal', 'friendly'] as const).flatMap((tone) => (['brief', 'detailed'] as const).flatMap((length) => (['modest', 'confident'] as const).map((stance): Voice => ({ tone, length, stance }))));
it.each(voices)('exports the preview form for voice $tone/$length/$stance on both pages', (voice) => {
  const project = createProject();
  project.brief = { ...EMPTY_BRIEF, voice };
  const built = buildExportModel(project, exportContext);
  if (!built.ok) throw new Error(JSON.stringify(built.errors));
  for (const page of ['home', 'contact'] as const) {
    const expected = renderSmallBusiness({ page, params: built.value.params, tokens: built.value.tokens.css, content: project.content, voice });
    expect(renderReference(built.value, page).match(/<form[\s\S]*?<\/form>/)?.[0]).toBe(expected.match(/<form[\s\S]*?<\/form>/)?.[0]);
  }
});
