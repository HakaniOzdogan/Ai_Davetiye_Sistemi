// SSE stream endpoint — API_REFERENCE.md §AI Metin Üretimi
import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import {
  buildSystemPrompt,
  buildUserPrompt,
  TEMPERATURE_BY_TONE,
  type InvitationParams,
} from '../services/ai/promptBuilder.js'
import { checkOllamaHealth, streamOllamaChat } from '../services/ai/ollamaClient.js'
import { env } from '../config/env.js'

const generateSchema = z.object({
  orderId: z.string().uuid(),
  mod: z.enum(['HAZIR_SABLON', 'KISISELLESTIME', 'SIFIRDAN']),
  damat: z.string().min(1),
  gelin: z.string().min(1),
  damatAile: z.string().min(1),
  gelinAile: z.string().min(1),
  nikah: z.object({ tarih: z.string(), saat: z.string(), mekan: z.string() }),
  dugun: z.object({ tarih: z.string(), saat: z.string(), mekan: z.string() }),
  ton: z.enum(['resmi', 'samimi', 'siirsel', 'geleneksel']),
  dil: z.enum(['Turkce', 'Osmanlica', 'Ingilizce']),
  dini: z.enum(['laik', 'dini']),
  adet: z.number().int().min(1).max(3).default(2),
  sablon: z.string().optional(),
  verseId: z.string().optional(),
  duaType: z.enum(['klasik', 'genisletilmis', 'salihat']).optional(),
})

const finalizeSchema = z.object({
  finalText: z.string().min(1),
})

const rateSchema = z.object({
  score: z.number().int().min(1).max(5),
})

export const generateRoutes: FastifyPluginAsync = async (app) => {
  // POST /generate/text — SSE stream
  app.post('/text', { preHandler: [app.authenticate] }, async (request, reply) => {
    const body = generateSchema.parse(request.body)
    const user = request.user

    // Ollama sağlık kontrolü
    const ollamaOk = await checkOllamaHealth()
    if (!ollamaOk) {
      return reply
        .status(503)
        .send({ error: { code: 'AI_SERVICE_UNAVAILABLE', message: 'AI servisi şu an kullanılamıyor. Lütfen daha sonra tekrar deneyin.' } })
    }

    const params: InvitationParams = {
      mode: body.mod,
      damat: body.damat,
      gelin: body.gelin,
      damatAile: body.damatAile,
      gelinAile: body.gelinAile,
      nikah: body.nikah,
      dugun: body.dugun,
      ton: body.ton,
      dil: body.dil,
      dini: body.dini,
      adet: body.adet,
      sablon: body.sablon,
      verseId: body.verseId,
      duaType: body.duaType,
    }

    const systemPrompt = buildSystemPrompt(params)
    const userPrompt = buildUserPrompt(params)
    const temperature = TEMPERATURE_BY_TONE[body.ton]

    // AiText kaydı oluştur
    const aiText = await app.prisma.aiText.create({
      data: {
        orderId: body.orderId,
        userId: user.sub,
        mode: body.mod,
        prompt: userPrompt,
        generatedText: '',
        modelUsed: env.OLLAMA_MODEL,
        temperature,
      },
    })

    // SSE headers
    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    })

    const sendEvent = (data: unknown) => {
      reply.raw.write(`data: ${JSON.stringify(data)}\n\n`)
    }

    sendEvent({ type: 'start', aiTextId: aiText.id })

    const startMs = Date.now()
    let fullText = ''

    try {
      const stream = streamOllamaChat(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        { temperature }
      )

      for await (const token of stream) {
        fullText += token
        sendEvent({ type: 'token', content: token })
      }

      const durationMs = Date.now() - startMs

      // Üretilen metni kaydet
      await app.prisma.aiText.update({
        where: { id: aiText.id },
        data: { generatedText: fullText, durationMs },
      })

      sendEvent({ type: 'done', fullText, durationMs })
    } catch (err) {
      app.log.error({ err, aiTextId: aiText.id }, 'AI üretim hatası')
      sendEvent({ type: 'error', message: 'Metin üretilirken hata oluştu.' })
    } finally {
      reply.raw.end()
    }
  })

  // POST /generate/text/:aiTextId/finalize
  app.post('/text/:aiTextId/finalize', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { aiTextId } = request.params as { aiTextId: string }
    const { finalText } = finalizeSchema.parse(request.body)

    const aiText = await app.prisma.aiText.findUnique({ where: { id: aiTextId } })
    if (!aiText) {
      return reply.status(404).send({ error: { code: 'AI_TEXT_NOT_FOUND', message: 'AI metni bulunamadı.' } })
    }

    // edit_ratio hesapla (Levenshtein benzeri basit oran)
    const editRatio = computeEditRatio(aiText.generatedText, finalText)
    const acceptedWithoutEdit = editRatio < 0.01

    const updated = await app.prisma.aiText.update({
      where: { id: aiTextId },
      data: {
        finalText,
        editRatio,
        acceptedWithoutEdit,
        isFineTuningReady: editRatio < 0.15,
      },
      select: { id: true, editRatio: true, acceptedWithoutEdit: true },
    })

    reply.send({ data: updated })
  })

  // POST /generate/text/:aiTextId/rate
  app.post('/text/:aiTextId/rate', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { aiTextId } = request.params as { aiTextId: string }
    const { score } = rateSchema.parse(request.body)

    const updated = await app.prisma.aiText.update({
      where: { id: aiTextId },
      data: {
        qualityScore: score,
        isFineTuningReady: score >= 4,
      },
      select: { id: true, qualityScore: true },
    })

    reply.send({ data: updated })
  })
}

// AI_PROMPTS.md §10 — edit_ratio hesaplama
function computeEditRatio(original: string, edited: string): number {
  if (original === edited) return 0
  if (!original) return 1

  // Basit karakter tabanlı oran (Levenshtein yerine hız için)
  const longer = Math.max(original.length, edited.length)
  const distance = levenshtein(original, edited)
  return distance / longer
}

function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  )

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i]![j] = dp[i - 1]![j - 1]!
      } else {
        dp[i]![j] = 1 + Math.min(dp[i - 1]![j]!, dp[i]![j - 1]!, dp[i - 1]![j - 1]!)
      }
    }
  }

  return dp[m]![n]!
}
