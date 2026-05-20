// TMP-001..020 — Şablon galerisi testleri
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getTestApp, closeTestApp } from './helpers/buildApp.js'
import { truncateAll, disconnectDb } from './helpers/db.js'
import { createUser, createPrintshop, createTemplate, createOrder } from './helpers/factories.js'
import { authHeader } from './helpers/auth.js'
import type { FastifyInstance } from 'fastify'

let app: FastifyInstance

beforeAll(async () => { app = await getTestApp() })
afterAll(async () => { await closeTestApp(); await disconnectDb() })
beforeEach(async () => { await truncateAll() })

// ─── 8.1 Listeleme ve Filtreleme ────────────────────────────────

describe('TMP-001..010 — Listeleme', () => {
  it('TMP-001 tüm genel şablonlar listelenir', async () => {
    const shop = await createPrintshop()
    const customer = await createUser({ role: 'CUSTOMER' })
    await createTemplate({ printshopId: shop.id, isPublic: true })
    await createTemplate({ printshopId: shop.id, isPublic: false })

    const res = await app.inject({
      method: 'GET', url: '/api/v1/templates',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(200)
    const templates = res.json().data.templates as Array<{ isPublic: boolean }>
    expect(templates.every(t => t.isPublic === true)).toBe(true)
  })

  it('TMP-002 kategori filtresi — klasik', async () => {
    const shop = await createPrintshop()
    const customer = await createUser({ role: 'CUSTOMER' })
    await createTemplate({ printshopId: shop.id, isPublic: true, category: 'klasik' })
    await createTemplate({ printshopId: shop.id, isPublic: true, category: 'modern' })

    const res = await app.inject({
      method: 'GET', url: '/api/v1/templates?category=klasik',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(200)
    const templates = res.json().data.templates as Array<{ category: string }>
    expect(templates.every(t => t.category === 'klasik')).toBe(true)
  })

  it('TMP-008 boş arama sonucu → data.templates=[]', async () => {
    const customer = await createUser({ role: 'CUSTOMER' })
    const res = await app.inject({
      method: 'GET', url: '/api/v1/templates?search=xyznotexists',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.templates).toHaveLength(0)
  })

  it('TMP-010 sayfalama — limit=2', async () => {
    const shop = await createPrintshop()
    const customer = await createUser({ role: 'CUSTOMER' })
    // 3 genel şablon oluştur
    await createTemplate({ printshopId: shop.id, isPublic: true })
    await createTemplate({ printshopId: shop.id, isPublic: true })
    await createTemplate({ printshopId: shop.id, isPublic: true })

    const res = await app.inject({
      method: 'GET', url: '/api/v1/templates?limit=2',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.templates).toHaveLength(2)
  })
})

// ─── 8.2 Şablon Silme ────────────────────────────────────────

describe('TMP-017..020 — Şablon silme', () => {
  it('TMP-017 matbaacı kendi şablonunu silebilir → 204', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const template = await createTemplate({ printshopId: shop.id, isPublic: false })

    const res = await app.inject({
      method: 'DELETE', url: `/api/v1/templates/${template.id}`,
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
    })
    expect(res.statusCode).toBe(204)
  })

  it('TMP-018 başkasının şablonunu silme → 403', async () => {
    const shop1 = await createPrintshop()
    const shop2 = await createPrintshop()
    const staff1 = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop1.id })
    const template = await createTemplate({ printshopId: shop2.id, isPublic: false })

    const res = await app.inject({
      method: 'DELETE', url: `/api/v1/templates/${template.id}`,
      headers: { authorization: authHeader({ userId: staff1.id, role: 'PRINTSHOP_STAFF', printshopId: shop1.id }) },
    })
    expect(res.statusCode).toBe(403)
  })

  it('TMP-016 CUSTOMER şablon yükleyemez → 403', async () => {
    const customer = await createUser({ role: 'CUSTOMER' })
    const res = await app.inject({
      method: 'POST', url: '/api/v1/templates',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { name: 'Hacks', category: 'klasik', isPublic: true },
    })
    expect(res.statusCode).toBe(403)
  })
})
