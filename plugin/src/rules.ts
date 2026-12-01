// The Fitter's own two rule records. They use the kit's record shape. They live here, not in the kit, because the kit
// holds only checks that travel into a page as text, and these two need a checker around the page (D92).
import type { RuleRecord, SourceRef } from '../../packages/kit/src/index.js';

const plan: SourceRef = { title: 'The plan of this tool (PLAN.md, section 4.5: the Fitter)', basis: 'builder' };
const reviewed = '2026-12-01';

export const FITTER_RULES: readonly RuleRecord[] = [
  {
    id: 'fit-axe', group: 'fit', level: 'floor',
    plain: 'The axe scanner finds no serious or critical fault on the page.',
    why: 'A serious fault that a program can find stops some visitors from using the page at all.',
    check: { kind: 'page-check', fn: 'axeScan' }, evidence: 'convention',
    sources: [{ title: 'axe-core 4.14 rule descriptions (Deque)', url: 'https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md', basis: 'builder' }], reviewed,
  },
  {
    id: 'fit-reference', group: 'fit', level: 'rule',
    plain: 'The built page has the parts of the reference page, in the same order and in about the same places.',
    why: 'A build that drops or moves a part is no longer the page the owner chose, even when every color is right.',
    check: { kind: 'page-check', fn: 'referenceFit' }, evidence: 'expert-opinion', sources: [plan], reviewed,
  },
];
