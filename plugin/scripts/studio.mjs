// Loads the Studio's own code for a command: the core, the font files and notices exactly as the Studio's export uses
// them, and the Fitter's measuring code. A Prescription is proved against these, so they must be the Studio's, not a copy.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export async function loadStudio() {
  const server = await createServer({ root: resolve(root, 'apps/studio'), server: { middlewareMode: true, hmr: false, ws: false, fs: { allow: [root] } }, appType: 'custom', logLevel: 'error' });
  const core = await server.ssrLoadModule('@refraction/core');
  const { exportFontContext } = await server.ssrLoadModule('/src/fonts.ts');
  const { fitCheck, replan, FIT_BROWSER_ARGS } = await server.ssrLoadModule(resolve(root, 'plugin/src/check.ts'));
  return { core, context: exportFontContext(), fitCheck, replan, FIT_BROWSER_ARGS, close: () => server.close() };
}
