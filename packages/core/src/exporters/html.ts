import { overlaysOf } from '../engine.js';
import { renderSmallBusiness, type MockupPage } from '../templates/smallBusiness.js';
import { fontRules } from './fonts.js';
import type { ExportModel } from './types.js';

export function renderReference(model: ExportModel, page: MockupPage): string {
  const html = renderSmallBusiness({ page, params: model.params, tokens: model.tokens.css, content: model.project.content, voice: model.project.brief?.voice, overlays: overlaysOf(model.project), fontFaceCss: fontRules(model), links: 'live', pageHrefs: { home: 'mockup.html', contact: 'contact.html' } });
  return html.replace('<main', '<nav aria-label="Reference pages"><a href="mockup.html">Home reference</a> · <a href="contact.html">Contact reference</a></nav>\n<main');
}
