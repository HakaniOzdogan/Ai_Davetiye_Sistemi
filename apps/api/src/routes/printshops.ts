import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
})

export const printshopRoutes: FastifyPluginAsync = async (app) => {
  // GET /printshops/me
  app.get('/me', { preHandler: [app.authenticate] }, async (request, reply) => {
    const user = request.user
    if (!user.printshopId) {
      return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Matbaa bilgisi bulunamadı.' } })
    }

    const shop = await app.prisma.printShop.findUnique({
      where: { id: user.printshopId },
    })

    if (!shop) {
      return reply.status(404).send({ error: { code: 'PRINTSHOP_NOT_FOUND', message: 'Matbaa bulunamadı.' } })
    }

    reply.send({
      data: {
        ...shop,
        selfServiceUrl: `${process.env['BASE_URL']}/order/${shop.selfServiceSlug}`,
      },
    })
  })

  // PATCH /printshops/me
  app.patch('/me', { preHandler: [app.authenticate] }, async (request, reply) => {
    const user = request.user
    if (!user.printshopId) {
      return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Matbaa bilgisi bulunamadı.' } })
    }

    const body = updateSchema.parse(request.body)

    const shop = await app.prisma.printShop.update({
      where: { id: user.printshopId },
      data: body,
      select: { id: true, name: true, updatedAt: true },
    })

    reply.send({ data: shop })
  })
}
