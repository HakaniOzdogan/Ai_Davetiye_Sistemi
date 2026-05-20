// RBAC-001..018 — Rol ve yetki testleri
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getTestApp, closeTestApp } from './helpers/buildApp.js'
import { truncateAll, disconnectDb } from './helpers/db.js'
import { createUser, createPrintshop, createOrder, createTemplate } from './helpers/factories.js'
import { authHeader } from './helpers/auth.js'
import type { FastifyInstance } from 'fastify'

let app: FastifyInstance

beforeAll(async () => { app = await getTestApp() })
afterAll(async () => { await closeTestApp(); await disconnectDb() })
beforeEach(async () => { await truncateAll() })

// ─── 3.1 CUSTOMER Kısıtlamaları ────────────────────────────────

describe('RBAC-001..008 — CUSTOMER kısıtlamaları', () => {
  it('RBAC-001 CUSTOMER şablon yükleyemez → 403', async () => {
    const customer = await createUser({ role: 'CUSTOMER' })
    const res = await app.inject({
      method: 'POST', url: '/api/v1/templates',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { name: 'T', category: 'klasik', isPublic: false },
    })
    expect(res.statusCode).toBe(403)
  })

  it('RBAC-004 CUSTOMER başkasının siparişini göremez → 403', async () => {
    const shop = await createPrintshop()
    const customer1 = await createUser({ role: 'CUSTOMER' })
    const customer2 = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer1.id, printshopId: shop.id })

    const res = await app.inject({
      method: 'GET', url: `/api/v1/orders/${order.id}`,
      headers: { authorization: authHeader({ userId: customer2.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(403)
  })

  it('RBAC-006 CUSTOMER PDF export başlatabilir → 202', async () => {
    const shop = await createPrintshop()
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'APPROVED' })

    const res = await app.inject({
      method: 'POST', url: `/api/v1/orders/${order.id}/export`,
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    // 202 veya 400 (design boşsa) kabul edilebilir — 403 olmadığı önemli
    expect(res.statusCode).not.toBe(403)
  })

  it('RBAC-007 CUSTOMER kendi siparişini görebilir → 200', async () => {
    const shop = await createPrintshop()
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id })

    const res = await app.inject({
      method: 'GET', url: `/api/v1/orders/${order.id}`,
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(200)
  })
})

// ─── 3.2 PRINTSHOP_STAFF Yetkileri ─────────────────────────────

describe('RBAC-009..015 — PRINTSHOP_STAFF yetkileri', () => {
  it('RBAC-012 PRINTSHOP_STAFF sipariş durumu güncelleyebilir → 200', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id })

    const res = await app.inject({
      method: 'PATCH', url: `/api/v1/orders/${order.id}/status`,
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
      payload: { status: 'AWAITING_APPROVAL' },
    })
    expect(res.statusCode).toBe(200)
  })

  it('RBAC-013 PRINTSHOP_STAFF kendi matbaasının siparişlerini listeler', async () => {
    const shop1 = await createPrintshop()
    const shop2 = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop1.id })
    const customer = await createUser({ role: 'CUSTOMER' })

    // shop1'de sipariş
    await createOrder({ customerId: customer.id, printshopId: shop1.id })
    // shop2'de sipariş — görünmemeli
    await createOrder({ customerId: customer.id, printshopId: shop2.id })

    const res = await app.inject({
      method: 'GET', url: '/api/v1/orders',
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop1.id }) },
    })
    expect(res.statusCode).toBe(200)
    const orders = res.json().data.orders as Array<{ printshopId: string }>
    expect(orders.every(o => o.printshopId === shop1.id)).toBe(true)
  })

  it('RBAC-014 PRINTSHOP_STAFF başka matbaanın siparişini göremez → 403', async () => {
    const shop1 = await createPrintshop()
    const shop2 = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop1.id })
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop2.id })

    const res = await app.inject({
      method: 'GET', url: `/api/v1/orders/${order.id}`,
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop1.id }) },
    })
    expect(res.statusCode).toBe(403)
  })
})

// ─── 3.3 Token Manipülasyon ─────────────────────────────────────

describe('RBAC-016..018 — Token manipülasyon', () => {
  it('RBAC-016 geçersiz imzalı token → 401', async () => {
    // Başka bir secret ile imzalı token
    const fakeToken = 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJmYWtlIiwicm9sZSI6IlBSSU5UU0hPUF9BRE1JTiJ9.invalid_sig'
    const res = await app.inject({
      method: 'GET', url: '/api/v1/users/me',
      headers: { authorization: fakeToken },
    })
    expect(res.statusCode).toBe(401)
  })

  it('RBAC-018 logout sonrası token yenileme → 401', async () => {
    const user = await createUser({ role: 'CUSTOMER' })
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
