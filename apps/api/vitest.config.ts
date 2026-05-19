import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['src/db/generated/**', 'src/db/seed.ts', 'src/scripts/**'],
    },
  },
  resolve: {
    extensions: ['.ts', '.js'],
  },
})
