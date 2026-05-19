import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { pdfQueue } from '../workers/queues.js'

const createOrderSchema = z.object({
  customerId: z.string().uuid(),
  templateId: z.string().uuid().optional(),
  quantity: z.number().int().positive(),
  deliveryDate: z.string().datetime().optional(),
  notes: z.string().max(500).optional(),
})

const updateStatusSchema = z.object({
  status: z.enum(['DRAFT', 'AWAITING_APPROVAL', 'APPROVED', 'PRINTING', 'COMPLETED', 'CANCELLED']),
})

const listQuerySchema = z.object({
  status: z.enum(['DRAFT', 'AWAITING_APPROVAL', 'APPROVED', 'PRINTING', 'COMPLETED', 'CANCELLED']).optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().max(100).default(20),
  search: z.string().optional(),
})

export const orderRoutes: FastifyPluginAsync = async (app) => {
  // GET /orders
  app.get('/', { preHandler: [app.authenticate] }, async (request, reply) => {
    const query = listQuerySchema.parse(request.query)
    const user = request.user
    const skip = (query.page - 1) * query.limit

    const where: Record<string, unknown> = {}
    if (query.status) where['status'] = query.status
    if (user.role === 'CUSTOMER') where['customerId'] = user.sub
    if (user.role !== 'CUSTOMER' && user.printshopId) where['printshopId'] = user.printshopId
    if (query.search) {
      where['OR'] = [
        { customer: { name: { contains: query.search, mode: 'insensitive' } } },
        { id: { contains: query.search } },
      ]
    }

    const [orders, total] = await Promise.all([
      app.prisma.order.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { id: true, name: true, phone: true } },
          template: { select: { id: true, name: true, thumbnailUrl: true } },
        },
      }),
      app.prisma.order.count({ where }),
    ])

    reply.send({ data: orders, meta: { page: query.page, limit: query.limit, total } })
  })

  // POST /orders
  app.post('/', { preHandler: [app.authenticate] }, async (request, reply) => {
    const body = createOrderSchema.parse(request.body)
    const user = request.user

    if (!user.printshopId) {
      return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Sadece matbaacılar sipariş oluşturabilir.' } })
    }

    const order = await app.prisma.order.create({
      data: {
        customerId: body.customerId,
        printshopId: user.printshopId,
        templateId: body.templateId,
        quantity: body.quantity,
        deliveryDate: body.deliveryDate ? new Date(body.deliveryDate) : undefined,
        notes: body.notes,
      },
      select: { id: true, status: true, quantity: true, createdAt: true },
    })

    reply.status(201).send({ data: order })
  })

  // GET /orders/:id
  app.get('/:id', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string }

    const order = await app.prisma.order.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        printshop: { select: { id: true, name: true, phone: true } },
        template: { select: { id: true, name: true, thumbnailUrl: true } },
        design: { select: { id: true, previewUrl: true, pdfUrl: true, version: true, updatedAt: true } },
      },
    })

    if (!order) {
      return reply.status(404).send({ error: { code: 'ORDER_NOT_FOUND', message: 'Sipariş bulunamadı.' } })
    }

    reply.send({ data: order })
  })

  // PATCH /orders/:id/status
  app.patch('/:id/status', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const { status } = updateStatusSchema.parse(request.body)
    const user = request.user

    if (user.role === 'CUSTOMER') {
      return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Müşteriler sipariş durumunu güncelleyemez.' } })
    }

    const order = await app.prisma.order.update({
      where: { id },
      data: { status },
      select: { id: true, status: true, updatedAt: true },
    })

    reply.send({ data: order })
  })

  // POST /orders/:id/approve
  app.post('/:id/approve', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const user = request.user

    const order = await app.prisma.order.findUnique({ where: { id } })
    if (!order) {
      return reply.status(404).send({ error: { code: 'ORDER_NOT_FOUND', message: 'Sipariş bulunamadı.' } })
    }

    if (order.customerId !== user.sub) {
      return reply.status(403).send({ error: { code: 'FORBIDDEN', message: 'Yalnızca sipariş sahibi onaylayabilir.' } })
    }

    const updated = await app.prisma.order.update({
      where: { id },
      data: { status: 'APPROVED', approvedAt: new Date() },
      select: { id: true, status: true, approvedAt: true },
    })

    reply.send({ data: updated })
  })

  // POST /orders/:id/export
  app.post('/:id/export', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string }

    const order = await app.prisma.order.findUnique({
      where: { id },
      include: { design: true },
    })

    if (!order) {
      return reply.status(404).send({ error: { code: 'ORDER_NOT_FOUND', message: 'Sipariş bulunamadı.' } })
    }

    if (!order.design) {
      return reply.status(422).send({ error: { code: 'NO_DESIGN', message: 'Sipariş için henüz tasarım oluşturulmamış.' } })
    }

    const job = await pdfQueue.add('pdf-export', { orderId: id, designId: order.design.id })

    reply.status(202).send({
      data: {
        jobId: job.id,
        message: 'PDF hazırlanıyor. Hazır olduğunda bildirim gönderilecek.',
        estimatedSeconds: 20,
      },
    })
  })
}
