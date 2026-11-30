import type { Project } from '../engine.js';
import { buildExportModel } from './model.js';
import { renderPrescription } from './prescription.js';
import { renderDesign } from './design.js';
import { toDtcg } from './dtcg.js';
import { toShadcnTheme } from './shadcn.js';
import { renderReference } from './html.js';
import { renderFontNotes } from './fonts.js';
import { validateBundle } from './validate.js';
import { EXPORT_PATHS, type ExportContext, type ExportResult, type PrescriptionBundle } from './types.js';

import { renderTokensCss } from './dtcg.js';
export * from './types.js';
export { buildExportModel, renderPrescription, renderDesign, toDtcg, toShadcnTheme, renderReference, renderFontNotes, validateBundle };
export { quoteOwnerData } from './content.js';

export function exportPrescription(project: Project, context: ExportContext): ExportResult<PrescriptionBundle> {
  const built = buildExportModel(project, context);
  if (!built.ok) return built;
  try {
    const model = built.value;
    const texts = [renderPrescription(model), renderDesign(model), JSON.stringify(toDtcg(model), null, 2) + '\n', renderTokensCss(model.tokens.css, model.params.theme), JSON.stringify(toShadcnTheme(model), null, 2) + '\n', renderReference(model, 'home'), renderReference(model, 'contact'), renderFontNotes(model)];
    const bundle: PrescriptionBundle = { formatVersion: 1, files: EXPORT_PATHS.map((path, index) => ({ path, mediaType: path.endsWith('.json') ? 'application/json' : path.endsWith('.html') ? 'text/html' : path.endsWith('.css') ? 'text/css' : 'text/markdown', text: texts[index]! })) };
    const errors = validateBundle(bundle);
    return errors.length ? { ok: false, errors } : { ok: true, value: bundle, warnings: built.warnings };
  } catch (error) { return { ok: false, errors: [{ code: 'render', path: 'bundle', message: error instanceof Error ? error.message : 'Cannot render this Prescription.' }] }; }
}
