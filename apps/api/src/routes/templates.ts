import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { env } from '../config/env.js'

const listQuerySchema = z.object({
  category: z.enum(['klasik', 'modern', 'romantik', 'geleneksel', 'dini']).optional(),
  search: z.string().optional(),
  isPublic: z.coerce.boolean().optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().max(100).default(20),
})

export const templateRoutes: FastifyPluginAsync = async (app) => {
  // GET /templates
  app.get('/', { preHandler: [app.authenticate] }, async (request, reply) => {
    const query = listQuerySchema.parse(request.query)
    const skip = (query.page - 1) * query.limit

    const where: Record<string, unknown> = {}
    if (query.category) where['category'] = query.category
    if (query.isPublic !== undefined) where['isPublic'] = query.isPublic
    if (query.search) where['name'] = { contains: query.search, mode: 'insensitive' }

    const [templates, total] = await Promise.all([
      app.prisma.template.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, category: true, thumbnailUrl: true, isPublic: true, createdAt: true },
      }),
      app.prisma.template.count({ where }),
    ])

    reply.send({ data: templates, meta: { page: query.page, limit: query.limit, total } })
  })

  // POST /templates (multipart/form-data)
  app.post('/', { preHandler: [app.authenticate] }, async (request, reply) => {
    const user = request.user
    if (!user.printshopId) {
      return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sadece matbaacılar şablon yükleyebilir.' } })
    }

    const parts = request.parts()
    const fields: Record<string, string> = {}
    let fileBuffer: Buffer | null = null
    let thumbnailBuffer: Buffer | null = null
    let fileExt = 'json'
    let thumbExt = 'jpg'

    for await (const part of parts) {
      if (part.type === 'field') {
        fields[part.fieldname] = part.value as string
      } else if (part.type === 'file') {
        const chunks: Buffer[] = []
        for await (const chunk of part.file) {
          chunks.push(chunk)
        }
        const buffer = Buffer.concat(chunks)

        if (part.fieldname === 'file') {
          fileBuffer = buffer
          fileExt = part.filename?.split('.').pop() ?? 'json'
        } else if (part.fieldname === 'thumbnail') {
          thumbnailBuffer = buffer
          thumbExt = part.filename?.split('.').pop() ?? 'jpg'
        }
      }
    }

    const name = fields['name'] ?? 'Şablon'
    const category = fields['category'] ?? 'klasik'
    const isPublic = fields['isPublic'] === 'true'

    let fileUrl: string | undefined
    let thumbnailUrl: string | undefined

    if (fileBuffer) {
      const objectName = `templates/${user.printshopId}/${Date.now()}-template.${fileExt}`
      await app.minio.putObject(env.MINIO_BUCKET, objectName, fileBuffer)
      fileUrl = `http://${env.MINIO_ENDPOINT}:${env.MINIO_PORT}/${env.MINIO_BUCKET}/${objectName}`
    }

    if (thumbnailBuffer) {
      const objectName = `templates/${user.printshopId}/${Date.now()}-thumb.${thumbExt}`
      await app.minio.putObject(env.MINIO_BUCKET, objectName, thumbnailBuffer)
      thumbnailUrl = `http://${env.MINIO_ENDPOINT}:${env.MINIO_PORT}/${env.MINIO_BUCKET}/${objectName}`
    }

    const template = await app.prisma.template.create({
      data: { name, category, isPublic, fileUrl, thumbnailUrl, printshopId: user.printshopId },
      select: { id: true, name: true, fileUrl: true, thumbnailUrl: true },
    })

    reply.status(201).send({ data: template })
  })

  // DELETE /templates/:id
  app.delete('/:id', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const user = request.user

    const template = await app.prisma.template.findUnique({ where: { id } })
    if (!template) {
      return reply.status(404).send({ error: { code: 'TEMPLATE_NOT_FOUND', message: 'Şablon bulunamadı.' } })
    }

    if (template.printshopId !== user.printshopId) {
      return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Bu şablonu silme yetkiniz yok.' } })
    }

    await app.prisma.template.delete({ where: { id } })
    reply.status(204).send()
  })
}
