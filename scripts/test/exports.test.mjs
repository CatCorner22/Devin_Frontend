import { execFile } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { promisify } from 'node:util';
import { expect, it } from 'vitest';
import { GENERATED_KINDS, INVALID_FIXTURES } from '../validate-exports.mjs';

it('validates generated Prescription files and rejects every corrupt validator fixture in the normal unit suite', async () => {
  const { stdout } = await promisify(execFile)(process.execPath, ['scripts/validate-exports.mjs']);
  expect(stdout).toContain('PASS plain: DTCG, DESIGN.md, shadcn and core cross-file checks');
  expect(stdout).toContain('PASS dark: DTCG, DESIGN.md, shadcn and core cross-file checks');
  // The counts come from the folder and from the run, not from a fixed sentence (M6G-D-6).
  const committed = readdirSync(new URL('../../packages/core/test/fixtures/export-invalid/', import.meta.url)).sort();
  expect(committed).toEqual(INVALID_FIXTURES);
  for (const file of committed) expect(stdout).toContain(`EXPECTED REJECTION ${file}: `);
  const summary = /(\d+) bundles passed; (\d+) of (\d+) committed corrupt files and (\d+) of (\d+) generated corruptions rejected/.exec(stdout);
  const [bundles, rejected, expected, generated, planned] = summary?.slice(1).map(Number) ?? [];
  expect(bundles).toBe((stdout.match(/^PASS /gm) ?? []).length);
  expect(bundles).toBeGreaterThanOrEqual(6);
  expect([rejected, expected]).toEqual([committed.length, committed.length]);
  expect(generated).toBe(planned);
  expect(generated).toBe(bundles * GENERATED_KINDS);
  expect(stdout).toContain('The DESIGN.md validator and the typed-token comparison use the exporter\'s own code, so they are not independent checks');
});

it('fails the run when a committed corrupt file is missing', async () => {
  const { runExportValidation } = await import('../validate-exports.mjs');
  INVALID_FIXTURES.push('bad-not-there.json');
  try { await expect(runExportValidation()).rejects.toThrow('The committed corrupt files changed'); } finally { INVALID_FIXTURES.pop(); }
});
