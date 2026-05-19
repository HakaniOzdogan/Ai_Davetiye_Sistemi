// Ollama bağlantı katmanı — AGENT_RUNBOOK.md §Hata Yönetimi uygulanır
import { env } from '../../config/env.js'

export interface OllamaChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface OllamaStreamOptions {
  temperature?: number
  top_p?: number
  repeat_penalty?: number
  num_predict?: number
  seed?: number
}

export async function checkOllamaHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${env.OLLAMA_URL}/api/tags`, {
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return false
    const data = (await res.json()) as { models?: unknown[] }
    return Array.isArray(data.models)
  } catch {
    return false
  }
}

export async function* streamOllamaChat(
  messages: OllamaChatMessage[],
  options: OllamaStreamOptions = {}
): AsyncGenerator<string> {
  const body = {
    model: env.OLLAMA_MODEL,
    messages,
    stream: true,
    options: {
      temperature: options.temperature ?? env.OLLAMA_TEMPERATURE,
      top_p: options.top_p ?? env.OLLAMA_TOP_P,
      repeat_penalty: options.repeat_penalty ?? env.OLLAMA_REPEAT_PENALTY,
      num_predict: options.num_predict ?? 400,
      seed: options.seed ?? -1,
    },
  }

  // AGENT_RUNBOOK.md §4.2 — retry stratejisi
  let attempt = 0
  const maxAttempts = 3
  const delays = [0, 10_000, 30_000]

  while (attempt < maxAttempts) {
    try {
      const res = await fetch(`${env.OLLAMA_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(60_000),
      })

      if (!res.ok) {
        throw new Error(`Ollama HTTP ${res.status}: ${await res.text()}`)
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n').filter(Boolean)

        for (const line of lines) {
          try {
            const parsed = JSON.parse(line) as { message?: { content?: string }; done?: boolean }
            if (parsed.message?.content) {
              yield parsed.message.content
            }
          } catch {
            // JSON parse hatası — satırı atla
          }
        }
      }

      return // başarılı — döngüden çık
    } catch (err) {
      attempt++
      if (attempt >= maxAttempts) throw err

      const delay = delays[attempt] ?? 10_000
      await new Promise((r) => setTimeout(r, delay))
    }
  }
}
