import { describe, expect, it } from 'vitest';
import { KIT_RULES, ruleRecordSchema } from '../../packages/kit/src/index.js';
import { referenceFit } from '../src/check.js';
import { FITTER_RULES } from '../src/rules.js';

const page = [{ key: 'header', x: 0, y: 0 }, { key: 'h1 Fees you can plan for', x: 24, y: 120 }, { key: 'button Book a visit', x: 24, y: 300 }];
const fails = (build: typeof page, width = 1280): string[] => referenceFit(build, page, width).filter((f) => f.status === 'fails').map((f) => f.measured ?? '');

describe('the comparison with the reference page', () => {
  it('holds for the same parts in the same places', () => {
    expect(referenceFit(page, page, 375)).toEqual([{ ruleId: 'fit-reference', status: 'holds' }]);
  });
  it('reports a part that is missing and a part that was added', () => {
    expect(fails(page.slice(0, 2))).toEqual(['the reference has 1 of this part and the build has 0']);
    expect(fails([...page, { key: 'button Subscribe', x: 0, y: 400 }])).toEqual(['the build has 1 of this part and the reference has 0']);
  });
  it('reports parts in another order', () => {
    expect(fails([page[0]!, page[2]!, page[1]!])[0]).toContain('comes where the reference has');
  });
  it('allows a part to sit 5% of the width, and at least 24 px, from its place, and no more', () => {
    const moved = (by: number): typeof page => page.map((part, i) => (i === 2 ? { ...part, y: part.y + by } : part));
    expect(fails(moved(64))).toEqual([]);
    expect(fails(moved(65))).toHaveLength(1);
    expect(fails(moved(24), 375)).toEqual([]);
    expect(fails(moved(25), 375)).toHaveLength(1);
  });
  it('reports at most ten faults', () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ key: `h2 Part ${i}`, x: 0, y: i * 40 }));
    expect(referenceFit([], many, 375)).toHaveLength(10);
  });
});

describe("the Fitter's own rules", () => {
  it('are sound rule records whose ids no kit rule has', () => {
    const kit = new Set(KIT_RULES.map((rule) => rule.id));
    for (const rule of FITTER_RULES) {
      expect(ruleRecordSchema.safeParse(rule).success, rule.id).toBe(true);
      expect(kit.has(rule.id)).toBe(false);
    }
  });
});
