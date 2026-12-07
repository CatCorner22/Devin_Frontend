import { describe, expect, it } from 'vitest';
import { KIT_RULES, ruleRecordSchema } from '../../packages/kit/src/index.js';
import { referenceFit, type Part } from '../src/check.js';
import { FITTER_RULES } from '../src/rules.js';

const part = (key: string, x: number, y: number, h = 40): Part => ({ key, x, y, w: 200, h, paint: 'text rgb(0, 0, 0) on rgba(0, 0, 0, 0), weight 400, size 16px' });
const page = [part('header', 0, 0), part('h1 Fees you can plan for', 24, 120), part('button Book a visit', 24, 300)];
const fails = (build: typeof page, width = 1280): string[] => referenceFit(build, page, width).filter((f) => f.status === 'fails').map((f) => f.measured ?? '');

describe('the comparison with the reference page', () => {
  it('holds for the same parts in the same places', () => {
    expect(referenceFit(page, page, 375)).toEqual([{ ruleId: 'fit-reference', status: 'holds' }]);
  });
  it('reports a part that is missing and a part that was added', () => {
    expect(fails(page.slice(0, 2))).toEqual(['the reference has 1 of this part and the build has 0']);
    expect(fails([...page, part('button Subscribe', 0, 400)])).toEqual(['the build has 1 of this part and the reference has 0']);
  });
  it('reports a wrong title and, in the same check, a wrong color of another part', () => {
    const titled = [part('title Fees', 0, 0, 0), ...page];
    const build = [part('title Untitled', 0, 0, 0), page[0]!, { ...page[1]!, paint: 'text rgb(255, 0, 0)' }, page[2]!];
    const lines = referenceFit(build, titled, 1280).filter((f) => f.status === 'fails').map((f) => f.measured ?? '');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('title Untitled');
    expect(lines[1]).toContain('text rgb(255, 0, 0)');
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
  it('reports one part that is too tall once, where the difference begins, and not every part it pushes down', () => {
    const long = [part('header', 0, 0, 80), part('h1 One', 0, 100), part('h2 Two', 0, 300), part('h2 Three', 0, 500), part('footer', 0, 700)];
    const pushed = long.map((p, i) => (i === 0 ? { ...p, h: 180 } : { ...p, y: p.y + 100 }));
    const found = referenceFit(pushed, long, 1280).filter((f) => f.status === 'fails');
    expect(found).toHaveLength(1);
    expect(found[0]!.where).toBe('h1 One');
    expect(found[0]!.measured).toContain('The difference begins here');
    expect(found[0]!.measured).toContain('"header", is 180 px tall; the reference has it 80 px tall');
    // A second, separate difference further down is a second line.
    const twice = pushed.map((p, i) => (i === 4 ? { ...p, y: p.y + 100 } : p));
    expect(referenceFit(twice, long, 1280).filter((f) => f.status === 'fails').map((f) => f.where)).toEqual(['h1 One', 'footer']);
  });
  it('reports a part whose color, background, weight or size of letters differs from the reference', () => {
    const painted = page.map((p, i) => (i === 1 ? { ...p, paint: p.paint.replace('weight 400', 'weight 700') } : p));
    const found = fails(painted);
    expect(found).toHaveLength(1);
    expect(found[0]).toContain('weight 700, size 16px; the reference has text rgb(0, 0, 0) on rgba(0, 0, 0, 0), weight 400');
  });
  it('reports at most ten faults', () => {
    const many = Array.from({ length: 30 }, (_, i) => part(`h2 Part ${i}`, 0, i * 40));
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
