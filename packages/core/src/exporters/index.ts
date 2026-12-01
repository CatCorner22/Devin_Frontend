import type { Project } from '../engine.js';
import { buildExportModel } from './model.js';
import { renderPrescription } from './prescription.js';
import { renderDesign } from './design.js';
import { toDtcg } from './dtcg.js';
import { toShadcnTheme } from './shadcn.js';
import { renderReference } from './html.js';
import { renderFontNotes } from './fonts.js';
import { validateBundle } from './validate.js';
import { type ExportContext, type ExportResult, type PrescriptionBundle } from './types.js';

import { renderBundle } from './render.js';
export * from './types.js';
export { buildExportModel, renderPrescription, renderDesign, toDtcg, toShadcnTheme, renderReference, renderFontNotes, validateBundle };
export { quoteOwnerData } from './content.js';
export { savedProject } from './validate.js';

export function exportPrescription(project: Project, context: ExportContext): ExportResult<PrescriptionBundle> {
  const built = buildExportModel(project, context);
  if (!built.ok) return built;
  try {
    const bundle = renderBundle(built.value);
    const errors = validateBundle(bundle, context);
    return errors.length ? { ok: false, errors } : { ok: true, value: bundle, warnings: built.warnings };
  } catch (error) { return { ok: false, errors: [{ code: 'render', path: 'bundle', message: error instanceof Error ? error.message : 'Cannot render this Prescription.' }] }; }
}
