import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { expect, it } from 'vitest';

it('validates generated Prescription files and rejects every corrupt validator fixture in the normal unit suite', async () => {
  const { stdout } = await promisify(execFile)(process.execPath, ['scripts/validate-exports.mjs']);
  expect(stdout).toContain('PASS plain: DTCG, DESIGN.md, shadcn and core cross-file checks');
  expect(stdout).toContain('PASS dark: DTCG, DESIGN.md, shadcn and core cross-file checks');
  expect(stdout).toContain('all 7 corrupt files and 10 corrupt DESIGN/token combinations rejected');
  expect(stdout).toContain('DESIGN.md validator is ours, not independent.');
});
