import { expect, it } from 'vitest';
import { A11Y_PROFILES, DIRECTIONS, applyDirection, createProject, exportPrescription, pick, setSkin, skinsOf, type Project } from '../src/index.js';
import { exportContext } from './export-fixtures.js';

// The WCAG 2.x formula, written out here on the emitted hex values so the test does not lean on the core's own color math.
const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: string, b: string): number => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi! + 0.05) / (lo! + 0.05); };
const TEXT_PAIRS = [['foreground', 'background'], ['card-foreground', 'card'], ['popover-foreground', 'popover'], ['primary-foreground', 'primary'], ['secondary-foreground', 'secondary'], ['muted-foreground', 'muted'], ['accent-foreground', 'accent']] as const;

// One short test per Direction, so no single test nears the time limit.
it.each(DIRECTIONS.map((direction) => [direction.id, direction] as const))('exports no shadcn text role below 4.5 to 1 on its own background for %s, with every Skin, theme and contrast setting (Review 3)', (_id, direction) => {
  const failures: string[] = [];
  let checked = 0;
  const start = applyDirection(createProject(), direction.id);
  const projects: Project[] = [start, ...skinsOf(direction).map((skin) => setSkin(start, skin.id))];
  expect(projects.length).toBe(1 + (direction.skins ?? []).length);
  for (const base of projects) for (const theme of ['light', 'dark'] as const) for (const a11y of A11Y_PROFILES) {
    const project = { ...pick(base, 'theme', theme, '2026-11-30T00:00:00.000Z'), a11y };
    const result = exportPrescription(project, exportContext);
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    const vars = JSON.parse(result.value.files.find((f) => f.path === 'shadcn-theme.json')!.text).cssVars[theme] as Record<string, string>;
    for (const [fg, bg] of TEXT_PAIRS) {
      checked++;
      const measured = ratio(vars[fg]!, vars[bg]!);
      if (measured < 4.5) failures.push(`${base.skin ?? 'no Skin'} ${theme} ${a11y}: ${fg} on ${bg} = ${measured.toFixed(2)}`);
    }
  }
  expect(checked).toBe(projects.length * 2 * A11Y_PROFILES.length * TEXT_PAIRS.length);
  expect(failures).toEqual([]);
});
