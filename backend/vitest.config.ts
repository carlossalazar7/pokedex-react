import { defineConfig } from 'vitest/config';

const MIN_COVERAGE = 80;

export default defineConfig({
  test: {
    // Los tests nunca tocan la base del usuario ni dependen de su `.env`.
    env: { DATABASE_PATH: ':memory:', PORT: '4000', CORS_ORIGINS: 'http://localhost:5173' },
    setupFiles: ['test/support/silence-logs.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      // Puntos de entrada: solo encadenan piezas que ya se prueban por separado.
      exclude: ['src/main.ts', 'src/database/cli.ts', 'src/database/data-source.ts'],
      thresholds: {
        statements: MIN_COVERAGE,
        branches: MIN_COVERAGE,
        functions: MIN_COVERAGE,
        lines: MIN_COVERAGE,
      },
    },
  },
});
