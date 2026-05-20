import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.ts'],
    exclude: ['node_modules', 'node_modules_seed', 'dist'],
    pool: 'forks',
    poolOptions: { forks: { singleFork: true } },
    env: {
      NODE_ENV: 'test',
      BASE_URL: 'http://localhost:3000',
      DATABASE_URL: 'postgresql://davetiyeai@172.17.108.208:5433/davetiyeai?sslmode=disable',
      REDIS_URL: 'redis://:devpassword@172.17.108.208:6380',
      MINIO_ENDPOINT: 'localhost',
      MINIO_PORT: '9000',
      MINIO_USE_SSL: 'false',
      MINIO_ACCESS_KEY: 'minioadmin',
      MINIO_SECRET_KEY: 'minioadmin',
      MINIO_BUCKET: 'davetiyeai',
      OLLAMA_URL: 'http://localhost:11434',
      OLLAMA_MODEL: 'qwen2.5:14b',
      JWT_SECRET: 'test-secret-key-davetiyeai-minimum-32ch',
      NETGSM_USERCODE: 'test',
      NETGSM_PASSWORD: 'test',
      NETGSM_MSGHEADER: 'TEST',
    },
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
