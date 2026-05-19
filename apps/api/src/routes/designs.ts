import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'

const layoutDataSchema = z.object({
  version: z.number(),
  canvas: z.object({ width: z.number(), height: z.number(), unit: z.string(), bleed: z.number() }),
  background: z.object({ color: z.string(), imageUrl: z.string().nullable() }),
  elements: z.array(z.unknown()),
})

const updateDesignSchema = z.object({ layoutData: layoutDataSchema })

export const designRoutes: FastifyPluginAsync = async (app) => {
  // GET /designs/:orderId
  app.get('/:orderId', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { orderId } = request.params as { orderId: string }

    const design = await app.prisma.design.findUnique({ where: { orderId } })
    if (!design) {
      return reply.status(404).send({ error: { code: 'DESIGN_NOT_FOUND', message: 'Tasarım bulunamadı.' } })
    }

    reply.send({ data: design })
  })

  // PUT /designs/:orderId
  app.put('/:orderId', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { orderId } = request.params as { orderId: string }
    const { layoutData } = updateDesignSchema.parse(request.body)

    const design = await app.prisma.design.upsert({
      where: { orderId },
      update: { layoutData: layoutData as object, version: { increment: 1 } },
      create: { orderId, layoutData: layoutData as object },
      select: { id: true, version: true, previewUrl: true, updatedAt: true },
    })

    reply.send({ data: design })
  })

  // GET /designs/:orderId/preview
  app.get('/:orderId/preview', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { orderId } = request.params as { orderId: string }

    const design = await app.prisma.design.findUnique({
      where: { orderId },
      select: { previewUrl: true, updatedAt: true },
    })

    if (!design) {
      return reply.status(404).send({ error: { code: 'DESIGN_NOT_FOUND', message: 'Tasarım bulunamadı.' } })
    }

    reply.send({ data: { previewUrl: design.previewUrl, generatedAt: design.updatedAt } })
  })
}
