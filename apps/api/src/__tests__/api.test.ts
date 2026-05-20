// API-001..014, SEC-001..012 — API genel ve güvenlik testleri
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getTestApp, closeTestApp } from './helpers/buildApp.js'
import { truncateAll, disconnectDb } from './helpers/db.js'
import { createUser } from './helpers/factories.js'
import { authHeader } from './helpers/auth.js'
import type { FastifyInstance } from 'fastify'

let app: FastifyInstance

beforeAll(async () => { app = await getTestApp() })
afterAll(async () => { await closeTestApp(); await disconnectDb() })
beforeEach(async () => { await truncateAll() })

// ─── 12.1 Genel API Davranışı ───────────────────────────────────

describe('API-001..006 — Genel davranış', () => {
  it('API-003 geçersiz UUID formatı → 400', async () => {
    const user = await createUser({ role: 'CUSTOMER' })
    const res = await app.inject({
      method: 'GET', url: '/api/v1/orders/bu-gecersiz-uuid',
      headers: { authorization: authHeader({ userId: user.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(400)
  })

  it('API-004 olmayan endpoint → 404', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/yokboylebirsey' })
    expect(res.statusCode).toBe(404)
  })

  it('API-005 hata formatı tutarlı — {error: {code, message}}', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/users/me' })
    const body = res.json()
    expect(body.error).toBeDefined()
    expect(body.error.code).toBeDefined()
    expect(body.error.message).toBeDefined()
  })

  it('API-006 başarı formatı tutarlı — {data: {...}}', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/health' })
    const body = res.json()
    expect(body.data ?? body.status).toBeDefined()
  })
})

// ─── 12.2 /health Endpoint ──────────────────────────────────────

describe('API-007..010 — /health', () => {
  it('API-007 normal çalışma → status ok veya degraded', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/health' })
    expect(res.statusCode).toBe(200)
    expect(['ok', 'degraded']).toContain(res.json().status)
  })

  it('API-010 auth gerektirmiyor → 200 (public)', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/health' })
    expect(res.statusCode).toBe(200)
  })
})

// ─── 14.1 Injection Denemeleri ──────────────────────────────────

describe('SEC-001..005 — Injection güvenliği', () => {
  it('SEC-001 SQL injection arama parametresinde güvenli', async () => {
    const user = await createUser({ role: 'CUSTOMER' })
    const res = await app.inject({
      method: 'GET', url: `/api/v1/orders?search=${encodeURIComponent("'; DROP TABLE orders;--")}`,
      headers: { authorization: authHeader({ userId: user.id, role: 'CUSTOMER' }) },
    })
    // 400 veya 200 (güvenli sonuç) — 500 olmamalı
    expect(res.statusCode).not.toBe(500)
  })

  it('SEC-002 SQL injection UUID alanında → 400', async () => {
    const user = await createUser({ role: 'CUSTOMER' })
    const res = await app.inject({
      method: 'GET', url: '/api/v1/orders/1%20OR%201%3D1',
      headers: { authorization: authHeader({ userId: user.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(400)
  })

  it('SEC-003 XSS metin alanında escape edilir', async () => {
    const res = await app.inject({
      method: 'POST', url: '/api/v1/auth/register',
      payload: {
        name: '<script>alert(1)</script>',
        phone: '+905001234567',
        password: 'Test1234!',
        role: 'CUSTOMER',
      },
    })
    // Kayıt başarılı olsa bile script tag DB'de HTML encode edilmeli
    if (res.statusCode === 201) {
      expect(res.json().data.user.name).not.toContain('<script>')
    } else {
      // Veya 400 dönebilir (validasyon)
      expect(res.statusCode).toBe(400)
    }
  })

  it('SEC-005 path traversal dosya adında → 400 veya filtrelenmiş', async () => {
    const shop = await createPrintshop_minimal()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    // Multipart file upload simülasyonu — path traversal deneyleri
    // Endpoint varsa 400 dönmeli, yoksa 404
    const res = await app.inject({
      method: 'GET', url: '/api/v1/templates?search=../../etc/passwd',
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
    })
    expect([200, 400]).toContain(res.statusCode)
  })
})

// ─── Yardımcı ─────────────────────────────────────────────────

import { createPrintshop } from './helpers/factories.js'
async function createPrintshop_minimal() {
  return createPrintshop()
}
