import fp from 'fastify-plugin'
import Redis from 'ioredis'
import type { FastifyPluginAsync } from 'fastify'
import { env } from '../config/env.js'

declare module 'fastify' {
  interface FastifyInstance {
    redis: Redis
  }
}

const redisPlugin: FastifyPluginAsync = fp(async (app) => {
  const redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    lazyConnect: false,
  })

  redis.on('error', (err) => app.log.error({ err }, 'Redis bağlantı hatası'))
  redis.on('connect', () => app.log.info('Redis bağlandı'))

  app.decorate('redis', redis)

  app.addHook('onClose', async () => {
    await redis.quit()
  })
})

export { redisPlugin }
