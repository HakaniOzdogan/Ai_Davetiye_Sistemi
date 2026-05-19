import fp from 'fastify-plugin'
import { Client as MinioClient } from 'minio'
import type { FastifyPluginAsync } from 'fastify'
import { env } from '../config/env.js'

declare module 'fastify' {
  interface FastifyInstance {
    minio: MinioClient
  }
}

const minioPlugin: FastifyPluginAsync = fp(async (app) => {
  const minio = new MinioClient({
    endPoint: env.MINIO_ENDPOINT,
    port: env.MINIO_PORT,
    useSSL: env.MINIO_USE_SSL,
    accessKey: env.MINIO_ACCESS_KEY,
    secretKey: env.MINIO_SECRET_KEY,
  })

  // Bucket yoksa oluştur
  const exists = await minio.bucketExists(env.MINIO_BUCKET)
  if (!exists) {
    await minio.makeBucket(env.MINIO_BUCKET)
    app.log.info(`MinIO bucket oluşturuldu: ${env.MINIO_BUCKET}`)
  }

  app.decorate('minio', minio)
})

export { minioPlugin }
