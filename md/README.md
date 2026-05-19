# DavetiyeAI

**Matbaacılar için AI destekli düğün davetiyesi tasarım ve sipariş yönetim platformu.**

Hazır şablon seçimi, yerel AI ile metin oluşturma ve baskıya hazır PDF üretimini tek çatı altında birleştirir.

---

## Özellikler

- **AI metin üreteci** — 3 mod: hazır şablon, kişiselleştirme, sıfırdan üretim
- **Dini & laik ton desteği** — 6 Kur'an ayeti kütüphanesi, Türkçe/Osmanlıca/İngilizce
- **Tasarım editörü** — müşteri (basit) ve matbaacı (gelişmiş) modları
- **Baskıya hazır PDF** — PDF/X-1a, CMYK, 300 DPI, 3mm bleed
- **Sipariş yönetimi** — durum takibi, dijital onay, bildirimler
- **Tamamen yerel AI** — Ollama + Qwen 2.5, dışarıya veri çıkmaz
- **Fine-tuning hazır** — her üretim eğitim verisi olarak birikir

---

## Hızlı Başlangıç

### Gereksinimler

- Node.js 20 LTS
- Docker & Docker Compose 24+
- Ollama (yerel kurulum)
- 16 GB RAM (Qwen 2.5 14B için 32 GB önerilen)

### Kurulum

```bash
# Repoyu klonla
git clone https://github.com/your-org/davetiyeai.git
cd davetiyeai

# Bağımlılıkları yükle
pnpm install

# Ortam değişkenlerini ayarla
cp .env.example .env
# .env dosyasını düzenle

# Docker servislerini başlat (PostgreSQL, Redis, MinIO)
docker compose up -d

# Veritabanı migration
pnpm db:migrate

# Başlangıç verilerini yükle
pnpm db:seed

# Ollama modelini indir
ollama pull qwen2.5:14b

# Geliştirme sunucusunu başlat
pnpm dev
```

Tarayıcıda `http://localhost:3000` adresini aç.

---

## Komutlar

### Geliştirme

```bash
pnpm dev              # Tüm servisleri geliştirme modunda başlat
pnpm dev:web          # Yalnızca Next.js frontend
pnpm dev:api          # Yalnızca Fastify API
```

### Veritabanı

```bash
pnpm db:migrate       # Migration'ları çalıştır
pnpm db:migrate:dev   # Geliştirme migration + Prisma client üret
pnpm db:seed          # Başlangıç şablonlarını ve test verilerini yükle
pnpm db:studio        # Prisma Studio aç (görsel DB yönetimi)
pnpm db:reset         # DB'yi sıfırla ve tekrar seed et (dikkatli!)
```

### Test

```bash
pnpm test             # Tüm testleri çalıştır
pnpm test:unit        # Birim testleri
pnpm test:e2e         # E2E testleri (Playwright)
pnpm test:coverage    # Kapsam raporu
```

### Fine-tuning Verisi

```bash
pnpm ft:report        # Kaç örnek biriktiğini göster
pnpm ft:export        # JSONL dosyası oluştur
```

### Üretim

```bash
pnpm build            # Tüm uygulamayı derle
pnpm start            # Üretim modunda başlat
```

---

## Proje Yapısı

```
davetiyeai/
├── apps/
│   ├── web/          # Next.js 14 frontend
│   └── api/          # Fastify backend
├── packages/
│   ├── shared-types/ # Ortak TypeScript tipleri
│   └── prompt-templates/ # Davetiye metin şablonları
├── docker/           # Docker ve NGINX konfigürasyonu
├── scripts/          # Yardımcı betikler
└── docs/             # Tüm MD dokümantasyon dosyaları
```

---

## Dokümantasyon

| Belge | Açıklama |
|---|---|
| [PDR](./docs/DavetiyeAI_PDR_v1.md) | Ürün Gereksinim Belgesi |
| [TDR](./docs/DavetiyeAI_TDR_v1.md) | Teknik Tasarım Raporu |
| [Tasarım Sistemi](./docs/DavetiyeAI_Tasarim_Sistemi_v1.md) | Renk, tipografi, bileşenler |
| [API Referansı](./docs/API_REFERENCE.md) | Tüm endpoint'ler ve örnekler |
| [AI Promptları](./docs/AI_PROMPTS.md) | Prompt şablonları ve parametreler |
| [Onboarding](./docs/ONBOARDING.md) | İlk kurulum akışları |
| [Bildirimler](./docs/NOTIFICATIONS.md) | SMS ve e-posta şablonları |
| [Hata Durumları](./docs/ERROR_STATES.md) | Boş durum ve hata ekranları |
| [Test](./docs/TESTING.md) | Test stratejisi ve senaryolar |
| [Dağıtım](./docs/DEPLOYMENT.md) | Sunucu kurulumu ve DevOps |

---

## Teknoloji Stack

| Katman | Teknoloji |
|---|---|
| Frontend | Next.js 14, Tailwind CSS, shadcn/ui, Fabric.js |
| Backend | Node.js 20, Fastify 4, Prisma 5 |
| Veritabanı | PostgreSQL 16 |
| Cache & Kuyruk | Redis 7, BullMQ 5 |
| Dosya Deposu | MinIO |
| AI | Ollama, Qwen 2.5 14B |
| PDF | Puppeteer, pdf-lib |
| Auth | NextAuth.js 5, JWT |

---

## Katkı

Katkıda bulunmak için [CONTRIBUTING.md](./CONTRIBUTING.md) dosyasını incele.

---

*DavetiyeAI — v1.0 — Mayıs 2025*
