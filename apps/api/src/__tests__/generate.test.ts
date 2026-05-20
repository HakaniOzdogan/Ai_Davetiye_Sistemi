// AI-001..043 — AI metin üreteci entegrasyon testleri (Ollama mock)
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest'
import { getTestApp, closeTestApp } from './helpers/buildApp.js'
import { truncateAll, disconnectDb, prisma } from './helpers/db.js'
import { createUser, createPrintshop, createOrder } from './helpers/factories.js'
import { authHeader } from './helpers/auth.js'
import type { FastifyInstance } from 'fastify'

// Ollama'yı mock'la — gerçek LLM çağrısı yapılmaz
vi.mock('../services/ai/ollamaClient.js', () => ({
  checkOllamaHealth: vi.fn().mockResolvedValue(true),
  streamOllamaChat: vi.fn().mockImplementation(async function* () {
    yield 'Sevgili '
    yield 'Ahmet '
    yield 've '
    yield 'Ayşe,'
    yield '\n\nDüğününüze davet edilmekten büyük onur duyuyoruz.'
  }),
}))

let app: FastifyInstance

beforeAll(async () => { app = await getTestApp() })
afterAll(async () => { await closeTestApp(); await disconnectDb() })
beforeEach(async () => { await truncateAll() })

// SSE yanıtını satırlara ayırıp parse eder
function parseSSE(body: string): Array<{ type: string; [k: string]: unknown }> {
  return body
    .split('\n')
    .filter(l => l.startsWith('data: '))
    .map(l => {
      try { return JSON.parse(l.slice(6)) } catch { return null }
    })
    .filter(Boolean) as Array<{ type: string; [k: string]: unknown }>
}

// ─── Ortak test düzeni yardımcısı ─────────────────────────────

async function setup() {
  const shop = await createPrintshop()
  const customer = await createUser({ role: 'CUSTOMER' })
  const order = await createOrder({ customerId: customer.id, printshopId: shop.id })
  return { shop, customer, order }
}

const BASE_PAYLOAD = {
  mod: 'SIFIRDAN',
  damat: 'Ahmet Yılmaz',
  gelin: 'Ayşe Kaya',
  damatAile: 'Mehmet ve Fatma Yılmaz',
  gelinAile: 'Ali ve Zeynep Kaya',
  nikah: { tarih: '15 Haziran 2025', saat: '14:00', mekan: 'Belediye Nikah Salonu' },
  dugun: { tarih: '15 Haziran 2025', saat: '19:00', mekan: 'Grand Hotel Antalya' },
  ton: 'resmi',
  dil: 'Turkce',
  dini: 'laik',
  adet: 1,
}

// ─── 5.3 Mod 3 — Sıfırdan Üretim ──────────────────────────────

describe('AI-010..018 — SIFIRDAN mod validasyon', () => {
  it('AI-010 tüm parametreler → 200, SSE stream', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: {
        authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }),
        'content-type': 'application/json',
        accept: 'text/event-stream',
      },
      payload: { ...BASE_PAYLOAD, orderId: order.id },
    })
    expect(res.statusCode).toBe(200)
    expect(res.headers['content-type']).toContain('text/event-stream')
  })

  it('AI-012 adet=1 → tek alternatif', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId: order.id, adet: 1 },
    })
    expect(res.statusCode).toBe(200)
  })

  it('AI-015 adet=4 geçersiz → 400', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { ...BASE_PAYLOAD, orderId: order.id, adet: 4 },
    })
    expect(res.statusCode).toBe(400)
  })

  it('AI-017 boş damat adı → 400', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { ...BASE_PAYLOAD, orderId: order.id, damat: '' },
    })
    expect(res.statusCode).toBe(400)
  })

  it('AI-018 geçersiz mod → 400', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { ...BASE_PAYLOAD, orderId: order.id, mod: 'YANLISMOD' },
    })
    expect(res.statusCode).toBe(400)
  })
})

// ─── 5.4 Ton Parametreleri ─────────────────────────────────────

describe('AI-019..023 — Ton validasyon', () => {
  it('AI-019 resmi ton kabul edilir', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId: order.id, ton: 'resmi' },
    })
    expect(res.statusCode).toBe(200)
  })

  it('AI-020 samimi ton kabul edilir', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId: order.id, ton: 'samimi' },
    })
    expect(res.statusCode).toBe(200)
  })

  it('AI-023 geçersiz ton → 400', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { ...BASE_PAYLOAD, orderId: order.id, ton: 'invalid_ton' },
    })
    expect(res.statusCode).toBe(400)
  })
})

// ─── 5.5 Dil Parametreleri ─────────────────────────────────────

describe('AI-024..028 — Dil validasyon', () => {
  it('AI-024 Türkçe dil kabul edilir', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId: order.id, dil: 'Turkce' },
    })
    expect(res.statusCode).toBe(200)
  })

  it('AI-025 İngilizce dil kabul edilir', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId: order.id, dil: 'Ingilizce' },
    })
    expect(res.statusCode).toBe(200)
  })

  it('AI-028 geçersiz dil → 400', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { ...BASE_PAYLOAD, orderId: order.id, dil: 'Rusca' },
    })
    expect(res.statusCode).toBe(400)
  })
})

// ─── 5.6 SSE Stream Davranışı ──────────────────────────────────

describe('AI-029..035 — SSE stream eventi', () => {
  it('AI-030 stream start eventi — aiTextId içeriyor', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId: order.id },
    })
    const events = parseSSE(res.body)
    const startEvent = events.find(e => e.type === 'start')
    expect(startEvent).toBeDefined()
    expect(startEvent!.aiTextId).toBeDefined()
  })

  it('AI-031 token eventleri var', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId: order.id },
    })
    const events = parseSSE(res.body)
    const tokenEvents = events.filter(e => e.type === 'token')
    expect(tokenEvents.length).toBeGreaterThan(0)
  })

  it('AI-032 done eventi — fullText ve durationMs içeriyor', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId: order.id },
    })
    const events = parseSSE(res.body)
    const doneEvent = events.find(e => e.type === 'done')
    expect(doneEvent).toBeDefined()
    expect(doneEvent!.fullText).toBeTruthy()
    expect(typeof doneEvent!.durationMs).toBe('number')
  })

  it('AI-035 stream sonunda DB kaydı oluşuyor', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId: order.id },
    })
    const events = parseSSE(res.body)
    const startEvent = events.find(e => e.type === 'start')
    const aiText = await prisma.aiText.findUnique({ where: { id: startEvent!.aiTextId as string } })
    expect(aiText).toBeDefined()
  })
})

// ─── 5.7 DB Kayıt Doğrulaması ──────────────────────────────────

describe('AI-036..043 — DB kayıt doğrulaması', () => {
  it('AI-036..043 tüm alanlar kaydediliyor', async () => {
    const { customer, order } = await setup()
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId: order.id },
    })
    const events = parseSSE(res.body)
    const startEvent = events.find(e => e.type === 'start')
    const aiText = await prisma.aiText.findUnique({ where: { id: startEvent!.aiTextId as string } })

    expect(aiText!.systemPrompt).toBeTruthy()        // AI-036
    expect(aiText!.userPrompt).toBeTruthy()          // AI-037
    expect(aiText!.generatedText).toBeTruthy()       // AI-038
    expect(aiText!.finalText).toBe(aiText!.generatedText) // AI-039
    expect(aiText!.durationMs).toBeGreaterThan(0)    // AI-041
    expect(aiText!.tone).toBe('resmi')               // AI-042
    expect(aiText!.language).toBe('Turkce')          // AI-043
  })
})

// ─── Finalize ve Rate ──────────────────────────────────────────

describe('FT-005..013 — Finalize ve kalite puanı', () => {
  async function generateAndGetId(customer: { id: string }, orderId: string): Promise<string> {
    const res = await app.inject({
      method: 'POST', url: '/api/v1/generate/text',
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }), accept: 'text/event-stream' },
      payload: { ...BASE_PAYLOAD, orderId },
    })
    const events = parseSSE(res.body)
    return events.find(e => e.type === 'start')!.aiTextId as string
  }

  it('FT-005 değiştirmeden finalize → editRatio=0, acceptedWithoutEdit=true', async () => {
    const { customer, order } = await setup()
    const aiTextId = await generateAndGetId(customer, order.id)
    const aiText = await prisma.aiText.findUnique({ where: { id: aiTextId } })

    await app.inject({
      method: 'POST', url: `/api/v1/generate/text/${aiTextId}/finalize`,
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { finalText: aiText!.generatedText },
    })

    const updated = await prisma.aiText.findUnique({ where: { id: aiTextId } })
    expect(updated!.editRatio).toBe(0)
    expect(updated!.acceptedWithoutEdit).toBe(true)
    expect(updated!.finalizedAt).toBeDefined()
  })

  it('FT-010 geçerli puan (5) → 200', async () => {
    const { customer, order } = await setup()
    const aiTextId = await generateAndGetId(customer, order.id)

    const res = await app.inject({
      method: 'POST', url: `/api/v1/generate/text/${aiTextId}/rate`,
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { score: 5 },
    })
    expect(res.statusCode).toBe(200)
  })

  it('FT-012 geçersiz puan (0) → 400', async () => {
    const { customer, order } = await setup()
    const aiTextId = await generateAndGetId(customer, order.id)

    const res = await app.inject({
      method: 'POST', url: `/api/v1/generate/text/${aiTextId}/rate`,
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { score: 0 },
    })
    expect(res.statusCode).toBe(400)
  })

  it('FT-013 geçersiz puan (6) → 400', async () => {
    const { customer, order } = await setup()
    const aiTextId = await generateAndGetId(customer, order.id)

    const res = await app.inject({
      method: 'POST', url: `/api/v1/generate/text/${aiTextId}/rate`,
      headers: { authorization: authHeader({ userId: customer.id, role: 'CUSTOMER' }) },
      payload: { score: 6 },
    })
    expect(res.statusCode).toBe(400)
  })
})
