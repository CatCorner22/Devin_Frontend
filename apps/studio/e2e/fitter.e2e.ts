// The M7 exit test: on a deliberately flawed build, the Fitter's check finds every planted defect, and on a faithful build
// it reports no blocker. A blocker is a floor that fails (D92).
import { describe, expect, it } from 'vitest';
import { PLANTED } from '../../../plugin/fixtures/planted.js';
import { bundle, check, failing } from './fitter-support.js';

describe('the Fitter on a faithful build', () => {
  for (const name of ['plain', 'dark'] as const) for (const page of ['mockup.html', 'contact.html'] as const) {
    it(`reports no blocker and no failed rule: ${name}, ${page}`, async () => {
      const b = bundle(name);
      const result = await check(b, page, b.files[page]!);
      expect(result.blockers).toEqual([]);
      expect(result.findings.filter((f) => f.status === 'fails')).toEqual([]);
      // The dark fixture names Georgia, which the test computer does not have: the receipt must say so, not pass it.
      expect(result.receipt.notMeasured.some((line) => line.ruleId === 'fit-fonts')).toBe(name === 'dark');
      expect(result.grade.unmeasuredFloors).toEqual([]);
      expect(result.grade.grade).toBe('Meets floor');
      expect(result.text).toContain('A PERSON MUST STILL CHECK');
      expect(result.text).toContain('JUDGED BY THE MODEL\n- Nothing. This receipt is written by a program');
      for (const width of result.widths) expect(width.changedShare).toBe(0);
    }, 240_000);
  }
});

describe('the Fitter on a deliberately flawed build', () => {
  const b = bundle('plain');
  for (const defect of PLANTED) {
    it.concurrent(`finds the planted defect: ${defect.name}`, async () => {
      const source = b.files[defect.page ?? 'mockup.html']!;
      const flawed = defect.plant(source);
      expect(flawed, 'the defect must change the page').not.toBe(source);
      const result = await check(b, defect.page ?? 'mockup.html', flawed);
      expect(failing(result)).toContain(defect.ruleId);
      if (defect.blocker) expect(result.blockers).toContain(defect.ruleId);
      // A failed rule or warning that is no floor is reported and is never a blocker.
      else expect(result.blockers).not.toContain(defect.ruleId);
      for (const blocker of result.blockers) expect(result.rules.find((rule) => rule.id === blocker)?.level, blocker).toBe('floor');
    }, 240_000);
  }
});
