import { expect, it } from 'vitest';
import { SAMPLE_CONTENT } from '../src/index.js';
import { render } from './gate-render.js';

it('M5G-S-1: isolates directional controls inside each HTML field and does not let them affect the title', () => {
  for (const business of ['Acme\u202e', 'Acme\u2069\u202e']) {
    const html = render('contact', business);
    // Invisible characters leave the renderer as character references (M6G-S-2); a browser reads them back as the same characters.
    const decoded = html.replace(/&#x([0-9A-F]+);/g, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)));
    expect(decoded).toContain(`<bdi class="bidi-field">${business}</bdi> · ${SAMPLE_CONTENT.address}`);
    expect(decoded.match(/<title>(.*?)<\/title>/)?.[1]).not.toMatch(/\p{Bidi_Control}/u);
  }
  expect(render('contact', 'عيادة שלום')).toContain('عيادة שלום');
});
