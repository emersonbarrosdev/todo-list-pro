import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.spec.ts', 'worker/**/*.spec.ts', 'packages/domain/**/*.spec.mjs'],
    coverage: {
      provider: 'v8',
      include: ['packages/domain/**/*.mjs'],
      exclude: ['packages/domain/**/*.spec.mjs'],
      reporter: ['text', 'json-summary', 'html'],
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 80,
        perFile: true,
      },
    },
  },
});
