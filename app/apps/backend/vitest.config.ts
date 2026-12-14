import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    globals: true,
    setupFiles: ['test/setup.ts'],
    root: './',
    include: ['src/**/*.spec.ts', 'test/support/**/*.spec.ts'],
    unstubEnvs: true,
    clearMocks: true,
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.d.ts',
        'src/**/*.types.ts',
        'src/**/*.interface.ts',
        'src/**/*.module.ts',
        'src/**/dtos/**',
        'src/main.ts',
      ],
      thresholds: {
        'src/auth/guards/active-organization.guard.ts': {
          lines: 100,
          functions: 100,
          branches: 100,
        },
      },
    },
  },
});
