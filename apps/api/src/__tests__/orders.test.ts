// ORD-001..028 — Sipariş modülü entegrasyon testleri
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getTestApp, closeTestApp } from './helpers/buildApp.js'
import { truncateAll, disconnectDb } from './helpers/db.js'
import { createUser, createPrintshop, createOrder } from './helpers/factories.js'
import { authHeader } from './helpers/auth.js'
import type { FastifyInstance } from 'fastify'

let app: FastifyInstance

beforeAll(async () => { app = await getTestApp() })
afterAll(async () => { await closeTestApp(); await disconnectDb() })
beforeEach(async () => { await truncateAll() })

// ─── 4.1 Sipariş Oluşturma ──────────────────────────────────────

describe('ORD-001..009 — Sipariş oluşturma', () => {
  it('ORD-001 minimum geçerli sipariş → 201, status=DRAFT', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const customer = await createUser({ role: 'CUSTOMER' })

    const res = await app.inject({
      method: 'POST', url: '/api/v1/orders',
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
      payload: { customerId: customer.id, printshopId: shop.id, quantity: 100 },
    })
    expect(res.statusCode).toBe(201)
    expect(res.json().data.order.status).toBe('DRAFT')
  })

  it('ORD-004 geçmiş teslim tarihi → 400', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const customer = await createUser({ role: 'CUSTOMER' })

    const res = await app.inject({
      method: 'POST', url: '/api/v1/orders',
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
      payload: { customerId: customer.id, printshopId: shop.id, quantity: 100, deliveryDate: '2020-01-01' },
    })
    expect(res.statusCode).toBe(400)
  })

  it('ORD-006 negatif adet → 400', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const customer = await createUser({ role: 'CUSTOMER' })

    const res = await app.inject({
      method: 'POST', url: '/api/v1/orders',
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
      payload: { customerId: customer.id, printshopId: shop.id, quantity: -1 },
    })
    expect(res.statusCode).toBe(400)
  })

  it('ORD-007 sıfır adet → 400', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const customer = await createUser({ role: 'CUSTOMER' })

    const res = await app.inject({
      method: 'POST', url: '/api/v1/orders',
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
      payload: { customerId: customer.id, printshopId: shop.id, quantity: 0 },
    })
    expect(res.statusCode).toBe(400)
  })

  it('ORD-009 sipariş oluşunca design kaydı açılıyor', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const customer = await createUser({ role: 'CUSTOMER' })

    const res = await app.inject({
      method: 'POST', url: '/api/v1/orders',
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
      payload: { customerId: customer.id, printshopId: shop.id, quantity: 100 },
    })
    const orderId = res.json().data.order.id

    const detailRes = await app.inject({
      method: 'GET', url: `/api/v1/designs/${orderId}`,
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
    })
    expect(detailRes.statusCode).toBe(200)
  })
})

// ─── 4.2 Durum Makinesi ─────────────────────────────────────────

describe('ORD-010..017 — Durum makinesi', () => {
  it('ORD-010 DRAFT → AWAITING_APPROVAL', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'DRAFT' })

    const res = await app.inject({
      method: 'PATCH', url: `/api/v1/orders/${order.id}/status`,
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
      payload: { status: 'AWAITING_APPROVAL' },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.order.status).toBe('AWAITING_APPROVAL')
  })

  it('ORD-011 AWAITING_APPROVAL → APPROVED (müşteri onayı)', async () => {
    const shop = await createPrintshop()
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'AWAITING_APPROVAL' })

    const res = await app.inject({
      method: 'POST', url: `/api/v1/orders/${order.id}/approve`,
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.order.status).toBe('APPROVED')
  })

  it('ORD-013 PRINTING → COMPLETED', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'PRINTING' })

    const res = await app.inject({
      method: 'PATCH', url: `/api/v1/orders/${order.id}/status`,
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
      payload: { status: 'COMPLETED' },
    })
    expect(res.statusCode).toBe(200)
  })

  it('ORD-015 COMPLETED → DRAFT geçersiz → 400', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'COMPLETED' })

    const res = await app.inject({
      method: 'PATCH', url: `/api/v1/orders/${order.id}/status`,
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
      payload: { status: 'DRAFT' },
    })
    expect(res.statusCode).toBe(400)
  })

  it('ORD-017 CANCELLED → PRINTING geçersiz → 400', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'CANCELLED' })

    const res = await app.inject({
      method: 'PATCH', url: `/api/v1/orders/${order.id}/status`,
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
      payload: { status: 'PRINTING' },
    })
    expect(res.statusCode).toBe(400)
  })
})

// ─── 4.3 Dijital Onay ────────────────────────────────────────────

describe('ORD-018..022 — Dijital onay', () => {
  it('ORD-018 müşteri kendi siparişini onaylayabilir', async () => {
    const shop = await createPrintshop()
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'AWAITING_APPROVAL' })

    const res = await app.inject({
      method: 'POST', url: `/api/v1/orders/${order.id}/approve`,
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.order.status).toBe('APPROVED')
  })

  it('ORD-019 müşteri başkasının siparişini onaylayamaz → 403', async () => {
    const shop = await createPrintshop()
    const customer1 = await createUser({ role: 'CUSTOMER' })
    const customer2 = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer1.id, printshopId: shop.id, status: 'AWAITING_APPROVAL' })

    const res = await app.inject({
      method: 'POST', url: `/api/v1/orders/${order.id}/approve`,
      headers: { authorization: authHeader({ userId: customer2.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(403)
  })

  it('ORD-020 zaten APPROVED sipariş tekrar onaylanamaz → 400', async () => {
    const shop = await createPrintshop()
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'APPROVED' })

    const res = await app.inject({
      method: 'POST', url: `/api/v1/orders/${order.id}/approve`,
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(400)
  })

  it('ORD-021 DRAFT siparişi onaylanamaz → 400', async () => {
    const shop = await createPrintshop()
    const customer = await createUser({ role: 'CUSTOMER' })
    const order = await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'DRAFT' })

    const res = await app.inject({
      method: 'POST', url: `/api/v1/orders/${order.id}/approve`,
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(400)
  })
})

// ─── 4.4 Listeleme ve Filtreleme ─────────────────────────────────

describe('ORD-023..028 — Listeleme', () => {
  it('ORD-024 müşteri yalnızca kendi siparişlerini listeler', async () => {
    const shop = await createPrintshop()
    const customer1 = await createUser({ role: 'CUSTOMER' })
    const customer2 = await createUser({ role: 'CUSTOMER' })
    await createOrder({ customerId: customer1.id, printshopId: shop.id })
    await createOrder({ customerId: customer2.id, printshopId: shop.id })

    const res = await app.inject({
      method: 'GET', url: '/api/v1/orders',
      headers: { authorization: authHeader({ userId: customer1.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(200)
    const orders = res.json().data.orders as Array<{ customerId: string }>
    expect(orders.every(o => o.customerId === customer1.id)).toBe(true)
  })

  it('ORD-025 durum filtresi → yalnızca DRAFT', async () => {
    const shop = await createPrintshop()
    const customer = await createUser({ role: 'CUSTOMER' })
    await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'DRAFT' })
    await createOrder({ customerId: customer.id, printshopId: shop.id, status: 'APPROVED' })

    const res = await app.inject({
      method: 'GET', url: '/api/v1/orders?status=DRAFT',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
    })
    expect(res.statusCode).toBe(200)
    const orders = res.json().data.orders as Array<{ status: string }>
    expect(orders.every(o => o.status === 'DRAFT')).toBe(true)
  })

  it('ORD-028 boş liste → data.orders=[], total=0', async () => {
    const shop = await createPrintshop()
    const staff = await createUser({ role: 'PRINTSHOP_STAFF', printshopId: shop.id })

    const res = await app.inject({
      method: 'GET', url: '/api/v1/orders',
      headers: { authorization: authHeader({ userId: staff.id, role: 'PRINTSHOP_STAFF', printshopId: shop.id }) },
    })
    expect(res.statusCode).toBe(200)
    expect(res.json().data.total).toBe(0)
  })
})
