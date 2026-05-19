import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  notificationPrefs: z
    .object({
      sms: z.object({ orderUpdates: z.boolean().optional(), approvalReminder: z.boolean().optional() }).optional(),
      email: z.object({ orderUpdates: z.boolean().optional(), pdfReady: z.boolean().optional() }).optional(),
    })
    .optional(),
})

export const userRoutes: FastifyPluginAsync = async (app) => {
  // GET /users/me
  app.get('/me', { preHandler: [app.authenticate] }, async (request, reply) => {
    const user = request.user

    const me = await app.prisma.user.findUnique({
      where: { id: user.sub },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        notifPrefs: true,
      },
    })

    if (!me) {
      return reply.status(404).send({ error: { code: 'USER_NOT_FOUND', message: 'Kullanıcı bulunamadı.' } })
    }

    reply.send({
      data: {
        id: me.id,
        name: me.name,
        phone: me.phone,
        email: me.email,
        role: me.role,
        notificationPrefs: me.notifPrefs,
      },
    })
  })

  // PATCH /users/me
  app.patch('/me', { preHandler: [app.authenticate] }, async (request, reply) => {
    const user = request.user
    const body = updateSchema.parse(request.body)

    const updated = await app.prisma.user.update({
      where: { id: user.sub },
      data: {
        ...(body.name ? { name: body.name } : {}),
        ...(body.notificationPrefs ? { notifPrefs: body.notificationPrefs as object } : {}),
      },
      select: { id: true, name: true, updatedAt: true },
    })

    reply.send({ data: updated })
  })
}
