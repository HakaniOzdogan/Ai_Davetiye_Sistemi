import Fastify from 'fastify'
import { ZodError } from 'zod'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'
import multipart from '@fastify/multipart'
import { env } from './config/env.js'
import { prismaPlugin } from './plugins/prisma.js'
import { redisPlugin } from './plugins/redis.js'
import { minioPlugin } from './plugins/minio.js'
import { jwtPlugin } from './plugins/jwt.js'
import { authRoutes } from './routes/auth.js'
import { orderRoutes } from './routes/orders.js'
import { generateRoutes } from './routes/generate.js'
import { designRoutes } from './routes/designs.js'
import { templateRoutes } from './routes/templates.js'
import { printshopRoutes } from './routes/printshops.js'
import { userRoutes } from './routes/users.js'
import { healthRoutes } from './routes/health.js'

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: env.NODE_ENV === 'production' ? 'info' : 'debug',
      transport: env.NODE_ENV !== 'production' ? { target: 'pino-pretty' } : undefined,
    },
  })

  // Security
  await app.register(helmet, { contentSecurityPolicy: false })
  await app.register(cors, {
    origin: env.NODE_ENV === 'production' ? env.BASE_URL : true,
    credentials: true,
  })

  // Rate limiting
  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  })

  // Multipart (file uploads)
  await app.register(multipart, {
    limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
  })

  // Plugins (database, cache, storage, auth)
  await app.register(prismaPlugin)
  await app.register(redisPlugin)
  await app.register(minioPlugin)
  await app.register(jwtPlugin)

  // Error handler — API_REFERENCE.md §Hata Formatı
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: { code: 'VALIDATION_ERROR', message: error.errors[0]?.message ?? 'Geçersiz veri.' },
      })
    }
    const statusCode = error.statusCode ?? 500
    app.log.error(error)
    reply.status(statusCode).send({
      error: {
        code: error.code ?? 'INTERNAL_ERROR',
        message: error.message ?? 'Beklenmeyen bir hata oluştu.',
      },
    })
  })

  // Routes
  const prefix = '/api/v1'
  await app.register(healthRoutes, { prefix })
  await app.register(authRoutes, { prefix: `${prefix}/auth` })
  await app.register(orderRoutes, { prefix: `${prefix}/orders` })
  await app.register(generateRoutes, { prefix: `${prefix}/generate` })
  await app.register(designRoutes, { prefix: `${prefix}/designs` })
  await app.register(templateRoutes, { prefix: `${prefix}/templates` })
  await app.register(printshopRoutes, { prefix: `${prefix}/printshops` })
  await app.register(userRoutes, { prefix: `${prefix}/users` })

  return app
}
