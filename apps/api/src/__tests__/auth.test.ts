// AUTH-001..026 — Kimlik doğrulama entegrasyon testleri
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getTestApp, closeTestApp } from './helpers/buildApp.js'
import { truncateAll, disconnectDb, prisma } from './helpers/db.js'
import { createUser, createPrintshop } from './helpers/factories.js'
import { expiredToken } from './helpers/auth.js'
import type { FastifyInstance } from 'fastify'

let app: FastifyInstance

beforeAll(async () => { app = await getTestApp() })
afterAll(async () => { await closeTestApp(); await disconnectDb() })
beforeEach(async () => { await truncateAll() })

// ─── 2.1 Kayıt ────────────────────────────────────────────────────

describe('AUTH-001..010 — Register', () => {
  it('AUTH-001 geçerli müşteri kaydı', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/register',
      payload: { name: 'Test User', phone: '+905001234567', password: 'Test1234!', role: 'CUSTOMER' },
    })
    expect(res.statusCode).toBe(201)
    expect(res.json().data.id).toBeDefined()
  })

  it('AUTH-002 geçerli matbaacı kaydı (printshopId ile)', async () => {
    const shop = await createPrintshop()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/register',
      payload: { name: 'Matbaacı', phone: '+905001234568', password: 'Test1234!', role: 'PRINTSHOP_STAFF', printshopId: shop.id },
    })
    expect(res.statusCode).toBe(201)
  })

  it('AUTH-003 eksik name alanı → 400', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/register',
      payload: { phone: '+905001234567', password: 'Test1234!', role: 'CUSTOMER' },
    })
    expect(res.statusCode).toBe(400)
  })

  it('AUTH-004 geçersiz telefon (+olmadan) → 400', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/register',
      payload: { name: 'T', phone: '05551234567', password: 'Test1234!', role: 'CUSTOMER' },
    })
    expect(res.statusCode).toBe(400)
  })

  it('AUTH-005 geçersiz telefon (harf) → 400', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/register',
      payload: { name: 'T', phone: 'abc', password: 'Test1234!', role: 'CUSTOMER' },
    })
    expect(res.statusCode).toBe(400)
  })

  it('AUTH-007 kısa şifre → 400', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/register',
      payload: { name: 'T', phone: '+905001234567', password: 'abc', role: 'CUSTOMER' },
    })
    expect(res.statusCode).toBe(400)
  })

  it('AUTH-008 var olan telefon → 409', async () => {
    await createUser({ phone: '+905001234567' })
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/register',
      payload: { name: 'T2', phone: '+905001234567', password: 'Test1234!', role: 'CUSTOMER' },
    })
    expect(res.statusCode).toBe(409)
  })
})

// ─── 2.2 OTP ────────────────────────────────────────────────────

describe('AUTH-011..015 — OTP', () => {
  it('AUTH-011 OTP gönderme geçerli telefon → 200', async () => {
    await createUser({ phone: '+905001234567' })
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/otp/send',
      payload: { phone: '+905001234567' },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.expiresIn).toBeDefined()
  })

  it('AUTH-012 geçerli OTP onayı → 200', async () => {
    const user = await createUser({ phone: '+905001234569' })
    // OTP gönder
    await app.inject({ method: 'POST', url: '/api/v1/auth/otp/send', payload: { phone: user.phone } })
    // DB'den kodu al — OTP phone'a göre kaydediliyor (user FK yok)
    const otp = await prisma.otpCode.findFirst({ where: { phone: user.phone }, orderBy: { createdAt: 'desc' } })
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/otp/verify',
      payload: { phone: user.phone, code: otp!.code },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.verified).toBe(true)
  })

  it('AUTH-013 yanlış OTP → 400', async () => {
    const user = await createUser({ phone: '+905001234570' })
    await app.inject({ method: 'POST', url: '/api/v1/auth/otp/send', payload: { phone: user.phone } })
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/otp/verify',
      payload: { phone: user.phone, code: '000000' },
    })
    expect(res.statusCode).toBe(400)
  })
})

// ─── 2.3 Giriş ──────────────────────────────────────────────────

describe('AUTH-016..021 — Login', () => {
  it('AUTH-016 geçerli giriş → 200, token çifti', async () => {
    const user = await createUser({ phone: '+905001234580' })
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/login',
      payload: { phone: user.phone, password: user.password },
    })
    expect(res.statusCode).toBe(200)
    const { data } = res.json()
    expect(data.accessToken).toBeDefined()
    expect(data.refreshToken).toBeDefined()
    expect(data.user.id).toBeDefined()
  })

  it('AUTH-017 yanlış şifre → 401', async () => {
    const user = await createUser({ phone: '+905001234581' })
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/login',
      payload: { phone: user.phone, password: 'yanlis123' },
    })
    expect(res.statusCode).toBe(401)
  })

  it('AUTH-018 kayıtsız telefon → 401', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/login',
      payload: { phone: '+905009999999', password: 'Test1234!' },
    })
    expect(res.statusCode).toBe(401)
  })

  it('AUTH-019 accessToken JWT formatında', async () => {
    const user = await createUser({ phone: '+905001234582' })
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/login',
      payload: { phone: user.phone, password: user.password },
    })
    const { accessToken } = res.json().data
    const parts = accessToken.split('.')
    expect(parts).toHaveLength(3) // header.payload.signature
  })
})

// ─── 2.4 Token Yönetimi ─────────────────────────────────────────

describe('AUTH-022..026 — Token', () => {
  it('AUTH-022 token yenileme → 200, yeni accessToken', async () => {
    const user = await createUser({ phone: '+905001234590' })
    const loginRes = await app.inject({
      method: 'POST', url: '/api/v1/auth/login',
      payload: { phone: user.phone, password: user.password },
    })
    const { refreshToken } = loginRes.json().data
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/refresh',
      payload: { refreshToken },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.accessToken).toBeDefined()
  })

  it('AUTH-024 geçersiz token formatı → 401', async () => {
    const res = await app.inject({
      method: 'GET', url: '/api/v1/users/me',
      headers: { authorization: 'Bearer bozuk.token.burada' },
    })
    expect(res.statusCode).toBe(401)
  })

  it('AUTH-025 token olmadan korumalı endpoint → 401', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/users/me' })
    expect(res.statusCode).toBe(401)
  })

  it('AUTH-026 logout sonrası refresh token geçersiz', async () => {
    const user = await createUser({ phone: '+905001234591' })
    const loginRes = await app.inject({
      method: 'POST', url: '/api/v1/auth/login',
      payload: { phone: user.phone, password: user.password },
    })
    const { refreshToken, accessToken } = loginRes.json().data

    await app.inject({
      method: 'POST', url: '/api/v1/auth/logout',
      headers: { authorization: `Bearer ${accessToken}` },
    })

    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/refresh',
      payload: { refreshToken },
    })
    expect(res.statusCode).toBe(401)
  })
})
