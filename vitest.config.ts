// The generated smoke tests import this package by its name; resolve it to the source, so no build is needed.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const source = fileURLToPath(new URL('./src/index.ts', import.meta.url));

export default defineConfig({
  resolve: { alias: [{ find: /^@arina-ai\/arina-grid-di$/, replacement: source }] },
  test: { include: ['tests/**/*.test.ts'] },
});
