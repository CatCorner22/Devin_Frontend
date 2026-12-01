import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['packages/**/test/**/*.test.ts', 'plugin/test/**/*.test.ts', 'scripts/test/**/*.test.mjs'], environment: 'node' } });
