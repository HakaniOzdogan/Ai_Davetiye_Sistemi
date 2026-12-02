# DavetiyeAI — Yapay Zekâ Destekli Davetiye Platformu

> Matbaacılar için düğün davetiyesi metin üretimi ve sipariş yönetim platformu. Davetiye metnini tamamen yerel çalışan bir dil modeliyle (Ollama + Qwen 2.5) üretir, siparişi taslaktan baskıya kadar takip eder ve baskı PDF'ini arka planda kuyrukla hazırlar.

---

## Hangi sorunu çözüyor?

Davetiye matbaalarında her sipariş aynı döngüden geçer: müşteriden isimleri, tarihleri ve aile bilgilerini toplamak, uygun bir metin yazmak (resmî mi, samimi mi, ayetli mi?), müşteriye onaylatmak ve baskı dosyasını hazırlamak. Bu süreç telefon, WhatsApp ve elle yazılan metinler arasında dağılır.

DavetiyeAI bu döngüyü tek bir panelde toplar:

```
Sipariş oluştur → Bilgileri gir → AI metin üret (canlı akış) → Müşteri onayı → PDF kuyruğu → Baskı
```

Metin üretimi tamamen yerel Ollama sunucusunda yapılır; müşteri verisi harici bir yapay zekâ servisine gönderilmez.

## Öne çıkan özellikler

| | Özellik | Ne işe yarar? |
|---|---|---|
| ✍️ | **3 modlu AI metin üretimi** | `HAZIR_SABLON`, `KISISELLESTIME` ve `SIFIRDAN` modları; metin SSE ile kelime kelime arayüze akar. |
| 🎚️ | **Ton ve dil seçimi** | Resmî, samimi, şiirsel, geleneksel tonlar (her biri kendi `temperature` değeriyle); Türkçe, Osmanlıca ve İngilizce. |
| 🕌 | **Dinî / laik mod** | Dinî modda 6 ayetlik kütüphaneden (Rum, Nisa, Furkan, Hicr, Bakara, Tevbe) seçim ve dua eklenmesi. |
| 📦 | **Sipariş yaşam döngüsü** | `DRAFT → AWAITING_APPROVAL → APPROVED → PRINTING → COMPLETED` durumları; müşteri dijital onayı. |
| 🖨️ | **Kuyruklu PDF üretimi** | BullMQ + Puppeteer worker'ı A5 PDF üretir ve MinIO'ya yükler; API `202 Accepted` ile iş kimliği döner. |
| 👥 | **Rol tabanlı yetki** | Matbaa sahibi, matbaa personeli ve müşteri rolleri; JWT + refresh token, OTP ile doğrulama. |
| 🧠 | **Fine-tuning verisi** | Her üretim; düzenleme oranı, 1–5 kalite puanı ve "düzenlemeden kabul" bilgisiyle `ai_texts` tablosunda birikir. |
| 🛡️ | **Dayanıklı AI katmanı** | Ollama sağlık kontrolü, 3 denemeli retry (0 / 10 / 30 sn), servis kapalıysa anlamlı `503` hatası. |

## Mimari

```mermaid
flowchart LR
    subgraph apps
        WEB["apps/web<br/>Next.js 14 · NextAuth"]
        API["apps/api<br/>Fastify 4 · Prisma 5"]
        WRK["PDF worker<br/>BullMQ · Puppeteer"]
    end
    subgraph packages
        ST["packages/shared-types"]
    end

    WEB -- "REST /api/v1 + SSE" --> API
    API -- "Prisma" --> PG[(PostgreSQL 16)]
    API -- "kuyruk: pdf-generation" --> RD[(Redis 7)]
    RD --> WRK
    WRK -- "PDF" --> MN[(MinIO)]
    API --> MN
    API -- "/api/chat (stream)" --> OL["Ollama<br/>qwen2.5:14b"]
    ST -.-> WEB
    ST -.-> API
```

- **apps/web** — Giriş/kayıt, sipariş listesi ve detayı, AI metin üretim ekranı. API ile TanStack Query üzerinden konuşur.
- **apps/api** — `/api/v1` altında `auth`, `orders`, `generate`, `designs`, `templates`, `printshops`, `users` ve `health` route'ları. Helmet, CORS ve rate limit eklentileri açık.
- **PDF worker** — Ayrı bir süreç/konteyner olarak çalışır (`docker/Dockerfile.worker`, Chromium dahil).

## Teknoloji yığını

| Katman | Teknoloji |
|---|---|
| Monorepo | pnpm workspaces, Turborepo |
| Frontend | Next.js 14, React 18, Tailwind CSS, Radix UI, TanStack Query, NextAuth |
| Backend | Node.js 20, Fastify 4, Zod, Prisma 5 |
| Veritabanı | PostgreSQL 16 |
| Kuyruk / önbellek | Redis 7, BullMQ 5 |
| Dosya deposu | MinIO |
| Yapay zekâ | Ollama, Qwen 2.5 14B (yerel) |
| PDF | Puppeteer (Chromium) |
| Test | Vitest, Supertest, Playwright |
| Altyapı | Docker Compose, GitHub Actions (lint, birim test, kapsam, build) |

## Kurulum

Gereksinimler: Node.js ≥ 20 · pnpm ≥ 8 · Docker & Docker Compose · [Ollama](https://ollama.com)

```bash
pnpm install
cp .env.example .env          # değerleri kendi ortamına göre düzenle
docker compose up -d          # PostgreSQL, Redis, MinIO
pnpm db:migrate
pnpm db:seed
pnpm minio:setup              # bucket oluştur
ollama pull qwen2.5:14b
pnpm dev                      # web: http://localhost:3000
```

Sık kullanılan komutlar:

```bash
pnpm dev:web | pnpm dev:api   # tek uygulamayı başlat
pnpm test                     # tüm testler
pnpm test:e2e                 # Playwright E2E
pnpm db:studio                # Prisma Studio
```

Üretim için `docker-compose.prod.yml` web, api, worker, PostgreSQL, Redis ve MinIO servislerini birlikte ayağa kaldırır. Ayrıntılar: [DEPLOYMENT.md](md/DEPLOYMENT.md).

## Proje yapısı

```
├── apps/
│   ├── web/                  # Next.js 14 arayüz (App Router)
│   └── api/
│       ├── prisma/           # Veri modeli (PrintShop, User, Order, Design, AiText…)
│       └── src/
│           ├── routes/       # REST endpoint'leri
│           ├── services/ai/  # Ollama istemcisi, prompt builder, ayet kütüphanesi
│           ├── services/notify/  # SMS / e-posta şablonları
│           └── workers/      # BullMQ PDF worker'ı
├── packages/shared-types/    # Ortak TypeScript tipleri
├── docker/                   # api, web, worker Dockerfile'ları
├── scripts/                  # MinIO kurulumu, yedekleme, sağlık kontrolü
└── md/                       # Ürün ve teknik dokümantasyon
```

## Dokümantasyon

| Belge | İçerik |
|---|---|
| [md/README.md](md/README.md) | Ürün özeti ve komut listesi |
| [API_REFERENCE.md](md/API_REFERENCE.md) | Tüm endpoint'ler ve örnek istek/yanıtlar |
| [AI_PROMPTS.md](md/AI_PROMPTS.md) | Sistem/kullanıcı prompt şablonları ve parametreler |
| [DavetiyeAI_Tasarim_Sistemi_v1.md](md/DavetiyeAI_Tasarim_Sistemi_v1.md) | Renk, tipografi ve bileşen sistemi |
| [ONBOARDING.md](md/ONBOARDING.md) | Matbaacı ve müşteri için ilk kullanım akışları |
| [NOTIFICATIONS.md](md/NOTIFICATIONS.md) | SMS ve e-posta tetikleyicileri ve şablonları |
| [ERROR_STATES.md](md/ERROR_STATES.md) | Hata ve boş durum ekranları |
| [TESTING.md](md/TESTING.md) · [TEST_PLAN.md](md/TEST_PLAN.md) | Test stratejisi ve ayrıntılı test planı |
| [DEPLOYMENT.md](md/DEPLOYMENT.md) | Sunucu kurulumu, Docker, Ollama model yönetimi |
| [AGENT_RUNBOOK.md](md/AGENT_RUNBOOK.md) | Hata yönetimi ve geliştirme runbook'u |
| [CONTRIBUTING.md](md/CONTRIBUTING.md) · [CHANGELOG.md](md/CHANGELOG.md) | Katkı rehberi ve sürüm notları |

## Durum

Proje aktif geliştirme aşamasında. Kimlik doğrulama, sipariş akışı, AI metin üretimi ve PDF kuyruğu çalışır durumda; aşağıdakiler tasarım dokümanlarında tanımlı ancak henüz tamamlanmadı:

- [ ] **Baskıya hazır PDF** — worker şu an A5 boyutunda yer tutucu bir sayfa üretiyor; tasarımın render edilmesi, PDF/X-1a, CMYK, 300 DPI ve 3 mm taşma payı planlanıyor.
- [ ] **Görsel tasarım editörü** — müşteri (basit) ve matbaacı (gelişmiş) modlu Fabric.js editörü.
- [ ] **Bildirim gönderimi** — SMS (Netgsm) ve e-posta şablonları hazır, olaylara bağlanması bekliyor (OTP kodu şimdilik geliştirme loguna yazılıyor).
- [ ] **Fine-tuning dışa aktarımı** — veri birikiyor; `ft:report` / `ft:export` betikleri henüz eklenmedi.
