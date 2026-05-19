import type { FastifyPluginAsync } from 'fastify'
import { env } from '../config/env.js'

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get('/health', async (_request, reply) => {
    const checks = {
      database: 'ok' as 'ok' | 'unavailable',
      redis: 'ok' as 'ok' | 'unavailable',
      minio: 'ok' as 'ok' | 'unavailable',
      ollama: 'ok' as 'ok' | 'unavailable',
    }

    // Database
    try {
      await app.prisma.$queryRaw`SELECT 1`
    } catch {
      checks.database = 'unavailable'
    }

    // Redis
    try {
      const pong = await app.redis.ping()
      if (pong !== 'PONG') checks.redis = 'unavailable'
    } catch {
      checks.redis = 'unavailable'
    }

    // MinIO
    try {
      await app.minio.bucketExists(env.MINIO_BUCKET)
    } catch {
      checks.minio = 'unavailable'
    }

    // Ollama
    try {
      const res = await fetch(`${env.OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(3000) })
      if (!res.ok) checks.ollama = 'unavailable'
    } catch {
      checks.ollama = 'unavailable'
    }

    const allOk = Object.values(checks).every((v) => v === 'ok')
    const status = allOk ? 'ok' : 'degraded'

    reply.status(allOk ? 200 : 503).send({
      status,
      timestamp: new Date().toISOString(),
      services: checks,
    })
  })
}
