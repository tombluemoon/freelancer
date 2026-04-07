import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/unit/**/*.test.ts', 'apps/api/tests/**/*.test.ts'],
    coverage: {
      all: true,
      include: ['apps/api/src/**/*.ts', 'packages/shared/src/**/*.ts'],
      exclude: ['**/*.d.ts', 'packages/shared/src/index.ts'],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
      provider: 'istanbul',
      reporter: ['text', 'html'],
    },
  },
});
