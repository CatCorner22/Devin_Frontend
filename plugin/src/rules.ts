// The Fitter's own rule records. They use the kit's record shape. They live here, not in the kit, because the kit
// holds only checks that travel into a page as text, and these need a checker around the page (D92).
import type { RuleRecord, SourceRef } from '../../packages/kit/src/index.js';

const plan: SourceRef = { title: 'The plan of this tool (PLAN.md, section 4.5: the Fitter)', basis: 'builder' };
const reviewed = '2026-12-01';

export const FITTER_RULES: readonly RuleRecord[] = [
  {
    id: 'fit-axe', group: 'fit', level: 'floor',
    plain: 'The axe scanner finds no serious or critical fault on the page.',
    why: 'A serious fault that a program can find stops some visitors from using the page at all.',
    check: { kind: 'page-check', fn: 'axeScan' }, evidence: 'convention',
    sources: [{ title: 'axe-core 4.14 rule descriptions (Deque)', url: 'https://github.com/dequelabs/axe-core/blob/v4.14.0/doc/rule-descriptions.md', basis: 'builder' }], reviewed,
  },
  {
    id: 'fit-focus-on-screen', group: 'fit', level: 'floor',
    plain: 'Every part that takes the keyboard focus is on the page when it has the focus.',
    why: 'A person who uses the keyboard cannot see, and so cannot use, a link that is placed off the page.',
    check: { kind: 'page-check', fn: 'focusOnScreen' }, evidence: 'convention',
    sources: [{ title: 'WCAG 2.2, success criterion 2.4.7: Focus Visible (W3C)', url: 'https://www.w3.org/TR/WCAG22/#focus-visible', basis: 'builder' }], reviewed,
  },
  {
    id: 'fit-viewport', group: 'fit', level: 'floor',
    plain: 'The page tells a phone to draw it at the width of the phone, and lets the visitor zoom to at least twice the size.',
    why: 'Without that line a phone draws the page at desktop width and very small. A line that forbids zoom stops a person with low vision from enlarging the text.',
    check: { kind: 'page-check', fn: 'viewportLine' }, evidence: 'convention',
    sources: [{ title: 'WCAG 2.2, success criterion 1.4.4: Resize Text (W3C)', url: 'https://www.w3.org/TR/WCAG22/#resize-text', basis: 'builder' }], reviewed,
  },
  {
    id: 'fit-own-address', group: 'fit', level: 'floor',
    plain: 'The page asks for nothing from another address: no remote script, typeface, style sheet, picture, frame or analytics.',
    why: 'A remote file can change without notice, can follow the visitor, and fails when the other address is down.',
    check: { kind: 'page-check', fn: 'ownAddress' }, evidence: 'convention', sources: [plan], reviewed,
  },
  {
    id: 'fit-axe-lesser', group: 'fit', level: 'rule',
    plain: 'The axe scanner finds no moderate or minor fault on the page.',
    why: 'A lesser fault, such as a heading level that is skipped, makes the page harder to use with assistive software.',
    check: { kind: 'page-check', fn: 'axeScan' }, evidence: 'convention',
    sources: [{ title: 'axe-core 4.14 rule descriptions (Deque)', url: 'https://github.com/dequelabs/axe-core/blob/v4.14.0/doc/rule-descriptions.md', basis: 'builder' }], reviewed,
  },
  {
    id: 'fit-reference', group: 'fit', level: 'rule',
    plain: 'The built page has the parts of the reference page, with the same title, in the same order, in about the same places and in the same colors and weights.',
    why: 'A build that drops or moves a part is no longer the page the owner chose, even when every color is right.',
    check: { kind: 'page-check', fn: 'referenceFit' }, evidence: 'expert-opinion', sources: [plan], reviewed,
  },
];
