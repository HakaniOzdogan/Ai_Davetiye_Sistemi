import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import { env } from '../config/env.js'

const registerSchema = z.object({
  name: z.string().min(2),
  phone: z.string().regex(/^\+90\d{10}$/),
  email: z.string().email().optional(),
  password: z.string().min(8),
  role: z.enum(['PRINTSHOP_OWNER', 'PRINTSHOP_STAFF', 'CUSTOMER']),
  printshopId: z.string().uuid().optional(),
})

const loginSchema = z.object({
  phone: z.string(),
  password: z.string(),
})

const refreshSchema = z.object({
  refreshToken: z.string(),
})

const otpSendSchema = z.object({
  phone: z.string().regex(/^\+90\d{10}$/),
})

const otpVerifySchema = z.object({
  phone: z.string(),
  code: z.string().length(6),
})

export const authRoutes: FastifyPluginAsync = async (app) => {
  // POST /auth/register
  app.post('/register', async (request, reply) => {
    const body = registerSchema.parse(request.body)

    const existing = await app.prisma.user.findUnique({ where: { phone: body.phone } })
    if (existing) {
      return reply.status(409).send({ error: { code: 'PHONE_TAKEN', message: 'Bu telefon numarası zaten kayıtlı.' } })
    }

    const passwordHash = await bcrypt.hash(body.password, 12)

    const user = await app.prisma.user.create({
      data: {
        name: body.name,
        phone: body.phone,
        email: body.email,
        passwordHash,
        role: body.role,
        printshopId: body.printshopId,
      },
      select: { id: true, name: true, phone: true, role: true },
    })

    reply.status(201).send({ data: user })
  })

  // POST /auth/login
  app.post('/login', async (request, reply) => {
    const body = loginSchema.parse(request.body)

    const user = await app.prisma.user.findUnique({
      where: { phone: body.phone },
      include: { printshop: { select: { id: true } } },
    })

    if (!user || !user.active) {
      return reply.status(401).send({ error: { code: 'INVALID_CREDENTIALS', message: 'Telefon veya şifre hatalı.' } })
    }

    const valid = await bcrypt.compare(body.password, user.passwordHash)
    if (!valid) {
      return reply.status(401).send({ error: { code: 'INVALID_CREDENTIALS', message: 'Telefon veya şifre hatalı.' } })
    }

    const accessToken = app.jwt.sign({
      sub: user.id,
      role: user.role,
      printshopId: user.printshopId ?? undefined,
    })

    const refreshToken = crypto.randomBytes(64).toString('hex')
    await app.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 gün
      },
    })

    reply.send({
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          role: user.role,
          printshopId: user.printshopId,
        },
      },
    })
  })

  // POST /auth/refresh
  app.post('/refresh', async (request, reply) => {
    const { refreshToken } = refreshSchema.parse(request.body)

    const stored = await app.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    })

    if (!stored || stored.expiresAt < new Date()) {
      return reply.status(401).send({ error: { code: 'TOKEN_EXPIRED', message: 'Oturum süresi doldu, lütfen tekrar giriş yapın.' } })
    }

    const accessToken = app.jwt.sign({
      sub: stored.user.id,
      role: stored.user.role,
      printshopId: stored.user.printshopId ?? undefined,
    })

    reply.send({ data: { accessToken } })
  })

  // POST /auth/logout
  app.post('/logout', { preHandler: [app.authenticate] }, async (request, reply) => {
    const user = request.user
    await app.prisma.refreshToken.deleteMany({ where: { userId: user.sub } })
    reply.status(204).send()
  })

  // POST /auth/otp/send
  app.post('/otp/send', async (request, reply) => {
    const { phone } = otpSendSchema.parse(request.body)

    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000) // 5 dakika

    await app.prisma.otpCode.create({ data: { phone, code, expiresAt } })

    // TODO: Netgsm SMS gönder (NOTIFICATIONS.md)
    app.log.info({ phone, code }, 'OTP kodu gönderildi (geliştirme: log olarak)')

    reply.send({ data: { expiresIn: 300 } })
  })

  // POST /auth/otp/verify
  app.post('/otp/verify', async (request, reply) => {
    const { phone, code } = otpVerifySchema.parse(request.body)

    const otp = await app.prisma.otpCode.findFirst({
      where: { phone, code, verified: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    })

    if (!otp) {
      return reply.status(400).send({ error: { code: 'OTP_INVALID', message: 'Kod geçersiz veya süresi dolmuş.' } })
    }

    await app.prisma.otpCode.update({ where: { id: otp.id }, data: { verified: true } })

    reply.send({ data: { verified: true } })
  })
}
