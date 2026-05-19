# Changelog

Tüm önemli değişiklikler bu dosyada belgelenir. Format [Keep a Changelog](https://keepachangelog.com/tr/1.0.0/) standardını izler.

---

## [Yayınlanmadı] — 2026-05-19

### Eklendi
- Monorepo yapısı: `apps/web`, `apps/api`, `packages/shared-types`
- Docker Compose (geliştirme ve üretim) — PostgreSQL 16, Redis 7, MinIO
- Fastify 4 API: CORS, Helmet, Rate Limit, Multipart, JWT, Prisma, MinIO, Redis plugin'leri
- Prisma şeması: User, PrintShop, RefreshToken, OtpCode, Template, Order, Design, AiText
- Auth endpoint'leri: register, login, refresh, logout, OTP gönder/doğrula
- Sipariş CRUD, approve, export (BullMQ) endpoint'leri
- Tasarım ve şablon endpoint'leri
- `/api/v1/health` — tüm servisleri kontrol eder (503 degraded desteği)
- **AI Modülü** — AI_PROMPTS.md'nin tam implementasyonu:
  - 3 mod: HAZIR_SABLON, KISISELLESTIME, SIFIRDAN
  - 4 ton: resmi, samimi, şiirsel, geleneksel (ton'a göre temperature)
  - Laik ve dini mod; 6 ayet + 3 dua şablonu kütüphanesi
  - SSE streaming endpoint + Ollama retry stratejisi
  - edit_ratio hesaplama (Levenshtein) + fine-tuning hazırlık bayrağı
- BullMQ PDF worker (Puppeteer + MinIO)
- SMS şablonları (9 adet, Netgsm entegrasyonu, NOTIFICATIONS.md)
- E-posta şablonları (5 adet, Nodemailer SMTP, NOTIFICATIONS.md)
- Next.js 14: login sayfası, sipariş listesi, durum rozet'leri, boş durumlar, hata sayfaları
- Shared types paketi (API_REFERENCE.md'den türetildi)
- Scripts: health-check.sh, backup.sh, minio-setup.mjs (AGENT_RUNBOOK.md)
- Docker: Dockerfile.api, Dockerfile.web, Dockerfile.worker
- Vitest birim testleri: promptBuilder, verses
- Playwright E2E testleri: auth senaryoları
- GitHub Actions CI pipeline

---

## [Yayınlanmadı]

### Eklendi
- Proje iskeleti ve monorepo yapısı
- PDR, TDR ve Tasarım Sistemi belgeleri
- Ollama + Qwen 2.5 AI metin üreteci (3 mod)
- Dini ton prompt modülü (6 ayet kütüphanesi)
- Fine-tuning veri hattı (`trainingData.js`)
- Veritabanı şeması (Prisma)
- API endpoint tasarımı

---

## [1.0.0] — Planlanan İlk Sürüm

### Hedeflenen Özellikler

#### Çekirdek
- Kimlik doğrulama (müşteri ve matbaacı rolleri)
- AI metin üreteci — 3 mod, Ollama entegrasyonu, streaming
- Dini ve laik ton desteği
- Temel şablon galerisi (15 şablon)
- Basit tasarım editörü (müşteri modu)
- Gelişmiş tasarım editörü (matbaacı modu, bleed/CMYK)
- Baskıya hazır PDF export (PDF/X-1a, 300 DPI)
- Sipariş oluşturma ve durum takibi
- Dijital onay sistemi
- SMS bildirimleri

#### Altyapı
- PostgreSQL 16 + Prisma ORM
- MinIO dosya deposu
- Redis + BullMQ iş kuyruğu
- Docker Compose kurulumu
- Fine-tuning veri birikimi

---

*Format: `[Versiyon] — Tarih` / Değişiklik kategorileri: Eklendi, Değiştirildi, Kaldırıldı, Düzeltildi, Güvenlik*
