import { renderPrescription } from './prescription.js';
import { renderDesign } from './design.js';
import { renderTokensCss, toDtcg } from './dtcg.js';
import { toShadcnTheme } from './shadcn.js';
import { renderReference } from './html.js';
import { renderFontNotes } from './fonts.js';
import { EXPORT_PATHS, type ExportModel, type ExportPath, type PrescriptionBundle } from './types.js';

export const mediaTypeOf = (path: ExportPath): string => (path.endsWith('.json') ? 'application/json' : path.endsWith('.html') ? 'text/html' : path.endsWith('.css') ? 'text/css' : 'text/markdown');

/** The eight files one model determines. The exporter writes them, and the validator writes them again to compare. */
export function renderBundle(model: ExportModel): PrescriptionBundle {
  const texts = [renderPrescription(model), renderDesign(model), JSON.stringify(toDtcg(model), null, 2) + '\n', renderTokensCss(model.tokens.css, model.params.theme), JSON.stringify(toShadcnTheme(model), null, 2) + '\n', renderReference(model, 'home'), renderReference(model, 'contact'), renderFontNotes(model)];
  return { formatVersion: 1, files: EXPORT_PATHS.map((path, index) => ({ path, mediaType: mediaTypeOf(path), text: texts[index]! })) };
}
