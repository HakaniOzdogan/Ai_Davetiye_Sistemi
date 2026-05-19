# DavetiyeAI — Agent Runbook

**Bu belge Claude agent için yazılmıştır.**
Her görevi tamamlanmış say, yalnızca doğrulandığında. Hata aldığında bırakma — çöz. Mükemmel çalışana kadar devam et.

---

## Temel Davranış Kuralları

```
1. Her adımı çalıştır, çıktıyı oku, doğrula.
2. Hata aldığında: logla → analiz et → düzelt → tekrar dene.
3. Aynı hatayı 3 kez aldıysan: farklı yaklaşım dene.
4. "Muhtemelen çalışıyordur" deme — test et, gör.
5. Bir adım tamamlanmadan sonrakine geçme.
6. Tüm servisler sağlıklı olmadan "hazır" deme.
```

---

## İçindekiler

1. [Sistem Haritası](#1-sistem-haritası)
2. [Sıfırdan Kurulum](#2-sıfırdan-kurulum)
3. [Servis Sağlık Kontrolleri](#3-servis-sağlık-kontrolleri)
4. [Hata Yönetimi ve Retry Stratejisi](#4-hata-yönetimi-ve-retry-stratejisi)
5. [Bilinen Hatalar ve Çözümleri](#5-bilinen-hatalar-ve-çözümleri)
6. [Günlük Operasyon Görevleri](#6-günlük-operasyon-görevleri)
7. [Geliştirme Görevleri](#7-geliştirme-görevleri)
8. [Doğrulama Kontrol Listeleri](#8-doğrulama-kontrol-listeleri)
9. [Acil Müdahale](#9-acil-müdahale)
10. [Dokümantasyon Haritası](#10-dokümantasyon-haritası)

---

## 1. Sistem Haritası

### 1.1 Servisler ve Portlar

| Servis | Port | Kontrol Komutu | Beklenen Yanıt |
|---|---|---|---|
| Next.js frontend | 3000 | `curl -s http://localhost:3000` | HTML içeriği |
| Fastify API | 4000 | `curl -s http://localhost:4000/api/v1/health` | `{"status":"ok"}` |
| PostgreSQL | 5432 | `pg_isready -h localhost -p 5432` | `accepting connections` |
| Redis | 6379 | `redis-cli ping` | `PONG` |
| MinIO API | 9000 | `curl -s http://localhost:9000/minio/health/live` | HTTP 200 |
| Ollama | 11434 | `curl -s http://localhost:11434/api/tags` | JSON model listesi |
| BullMQ Worker | — | `curl -s http://localhost:4000/api/v1/health` | `workers: ok` |

### 1.2 Kritik Dosya Yolları

```
/opt/davetiyeai/           → proje kökü (üretim)
/opt/davetiyeai/.env       → ortam değişkenleri
/opt/davetiyeai/apps/web   → Next.js
/opt/davetiyeai/apps/api   → Fastify
/opt/backups/davetiyeai/   → yedekler
~/.ollama/models/          → Ollama modelleri
```

### 1.3 Bağımlılık Sırası

Servisler bu sırayla başlamalı. Önceki sağlıklı olmadan sonrakini başlatma.

```
PostgreSQL → Redis → MinIO → Ollama → Fastify API + Worker → Next.js
```

---

## 2. Sıfırdan Kurulum

Agent bu bölümü adım adım uygular. Her adımdan sonra doğrulama yapar, hata alırsa [Bölüm 4]'e geçer.

### Adım 1 — Sistem Gereksinimlerini Kontrol Et

```bash
# Node.js versiyonu
node --version
# Beklenen: v20.x.x — değilse: https://nodejs.org/en/download

# pnpm
pnpm --version
# Beklenen: 8.x.x — değilse: npm install -g pnpm

# Docker
docker --version
docker compose version
# Beklenen: Docker 24+, Compose 2.x

# Ollama
ollama --version
# Beklenen: herhangi bir versiyon — değilse: curl -fsSL https://ollama.ai/install.sh | sh

# RAM kontrolü
free -h
# Beklenen: en az 14G available — az ise qwen2.5:7b kullan
```

**Doğrulama:** Tüm araçlar mevcut ve versiyonlar uyumlu.

---

### Adım 2 — Repoyu Kur

```bash
cd /opt
git clone https://github.com/your-org/davetiyeai.git
cd davetiyeai

# Bağımlılıkları yükle
pnpm install

# Çıktıyı kontrol et — hata yoksa devam
echo "Exit: $?"
# Beklenen: Exit: 0
```

**Doğrulama:** `node_modules` oluştu, exit kodu 0.

---

### Adım 3 — Ortam Değişkenlerini Ayarla

```bash
cp .env.example .env

# Zorunlu değerleri doldur
# Minimum set (geliştirme):
cat >> .env << 'EOF'
DATABASE_URL=postgresql://davetiyeai:devpassword@localhost:5432/davetiyeai
REDIS_URL=redis://localhost:6379
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=davetiyeai
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:14b
NEXTAUTH_SECRET=dev-secret-minimum-32-chars-here
NEXTAUTH_URL=http://localhost:3000
JWT_SECRET=another-dev-secret-32-chars
NODE_ENV=development
EOF

# .env okunabilir mi?
cat .env | grep DATABASE_URL
# Beklenen: DATABASE_URL=postgresql://...
```

**Doğrulama:** `.env` mevcut, zorunlu değerler dolu.

---

### Adım 4 — Docker Servislerini Başlat

```bash
# Servisleri başlat
docker compose up -d postgres redis minio

# 5 saniye bekle
sleep 5

# Durumu kontrol et
docker compose ps
# Beklenen: postgres, redis, minio → "running"

# PostgreSQL hazır mı?
docker compose exec postgres pg_isready -U davetiyeai
# Beklenen: /var/run/postgresql:5432 - accepting connections

# Redis hazır mı?
docker compose exec redis redis-cli ping
# Beklenen: PONG

# MinIO hazır mı?
curl -s -o /dev/null -w "%{http_code}" http://localhost:9000/minio/health/live
# Beklenen: 200
```

**Doğrulama:** 3 servis de "running" ve sağlık kontrollerini geçti.

---

### Adım 5 — MinIO Bucket Oluştur

```bash
pnpm minio:setup

# Manuel alternatif (script çalışmazsa):
docker run --rm --network host \
  minio/mc alias set local http://localhost:9000 minioadmin minioadmin && \
  mc mb local/davetiyeai && \
  mc anonymous set download local/davetiyeai/templates

# Bucket var mı?
curl -s http://localhost:9000/davetiyeai -o /dev/null -w "%{http_code}"
# Beklenen: 200 veya 403 (erişim var ama izin kısıtlı — normal)
```

**Doğrulama:** Bucket oluşturuldu.

---

### Adım 6 — Veritabanı Kur

```bash
# Migration çalıştır
pnpm db:migrate
# Beklenen: "All migrations have been successfully applied."

# Başlangıç verilerini yükle
pnpm db:seed
# Beklenen: "Seed tamamlandı. X şablon eklendi."

# Tabloları doğrula
docker compose exec postgres psql -U davetiyeai -d davetiyeai -c "\dt"
# Beklenen: users, printshops, templates, orders, designs, ai_texts tablolarını görmelisin
```

**Doğrulama:** Tüm tablolar var, seed verileri yüklendi.

---

### Adım 7 — Ollama Modeli Yükle

```bash
# Ollama servisini başlat
sudo systemctl start ollama
sleep 3

# Model mevcut mu?
ollama list | grep qwen2.5
# Eğer yoksa indir:
ollama pull qwen2.5:14b
# Bu işlem 10-30 dakika sürebilir (8.9 GB)

# Model hazır mı?
curl -s http://localhost:11434/api/tags | grep qwen2.5
# Beklenen: "qwen2.5:14b" çıktıda görünmeli

# Basit test
echo '{"model":"qwen2.5:14b","prompt":"Merhaba","stream":false}' | \
  curl -s -X POST http://localhost:11434/api/generate -d @- | \
  grep -o '"response":"[^"]*"'
# Beklenen: JSON yanıt içinde bir metin
```

**Doğrulama:** Model listede var ve test isteğine yanıt veriyor.

---

### Adım 8 — Uygulamayı Derle ve Başlat

```bash
# Derleme (üretim için)
pnpm build
# Beklenen: ✓ Compiled successfully

# VEYA geliştirme modunda başlat
pnpm dev
# Beklenen: "Ready on http://localhost:3000" ve "API listening on 0.0.0.0:4000"
```

**Doğrulama:** Her iki çıktı da görünüyor.

---

### Adım 9 — Tam Sistem Doğrulaması

```bash
# Frontend
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000
# Beklenen: 200

# API sağlık
curl -s http://localhost:4000/api/v1/health | python3 -m json.tool
# Beklenen:
# {
#   "status": "ok",
#   "services": {
#     "database": "ok",
#     "redis": "ok",
#     "minio": "ok",
#     "ollama": "ok"
#   }
# }
```

**Doğrulama:** Tüm servisler `"ok"`. Kurulum tamamlandı.

---

## 3. Servis Sağlık Kontrolleri

Agent bu kontrolleri her görev öncesinde çalıştırır.

### Hızlı Kontrol (30 saniye)

```bash
#!/bin/bash
# scripts/health-check.sh

PASS=0; FAIL=0

check() {
  local name=$1; local cmd=$2; local expected=$3
  result=$(eval "$cmd" 2>/dev/null)
  if echo "$result" | grep -q "$expected"; then
    echo "✓ $name"
    PASS=$((PASS+1))
  else
    echo "✗ $name — beklenen: '$expected', alınan: '$result'"
    FAIL=$((FAIL+1))
  fi
}

check "PostgreSQL"  "pg_isready -h localhost -p 5432 -U davetiyeai"  "accepting"
check "Redis"       "redis-cli ping"                                   "PONG"
check "MinIO"       "curl -s -o /dev/null -w '%{http_code}' http://localhost:9000/minio/health/live" "200"
check "Ollama"      "curl -s http://localhost:11434/api/tags"          "models"
check "API"         "curl -s http://localhost:4000/api/v1/health"      "\"status\":\"ok\""
check "Frontend"    "curl -s -o /dev/null -w '%{http_code}' http://localhost:3000" "200"

echo "─────────────────────"
echo "Sonuç: $PASS başarılı, $FAIL başarısız"
[ $FAIL -eq 0 ] && echo "Sistem hazır." || echo "Düzeltme gerekiyor."
```

```bash
bash scripts/health-check.sh
```

---

## 4. Hata Yönetimi ve Retry Stratejisi

### 4.1 Genel Retry Algoritması

Agent bir hatayla karşılaştığında bu sırayı izler:

```
Hata alındı
    │
    ▼
1. Hata mesajını tam oku ve logla
    │
    ▼
2. Hata kategorisini belirle (bkz. Bölüm 5)
    │
    ▼
3. Kategori çözümünü uygula
    │
    ▼
4. Aynı komutu tekrar çalıştır
    │
    ├── Başarılı → devam et
    │
    └── Başarısız → farklı yaklaşım dene
           │
           ├── 2. deneme başarılı → devam et
           │
           └── 3. denemede de başarısız → servis log'larını incele
                      │
                      ├── Log'da yeni ipucu → o yönde çözüm dene
                      │
                      └── Log'da ipucu yok → bağımlılıkları kontrol et
```

### 4.2 Retry Bekletme Süreleri

| Durum | 1. Retry | 2. Retry | 3. Retry |
|---|---|---|---|
| Servis henüz başlamadı | 5 sn bekle | 15 sn bekle | 30 sn bekle |
| Ağ hatası | Hemen | 3 sn | 10 sn |
| Ollama timeout | 10 sn bekle | Model yeniden yükle | Küçük model dene |
| Migration hatası | Bağlantıyı kontrol et | DB sıfırla ve tekrar | Prisma schema doğrula |
| Build hatası | Bağımlılıkları güncelle | Cache temizle | node_modules sil ve yeniden kur |

### 4.3 Asla Yapılmayanlar

```
- Hata alınca sessizce geçme
- "Çalışıyor gibi görünüyor" deyip test etmeden ilerleme
- Doğrulama adımlarını atlama
- Başarısız adımı "sonraya bırakma"
- Üretim DB'sinde --force veya --reset kullanma
```

---

## 5. Bilinen Hatalar ve Çözümleri

### 5.1 Kurulum Hataları

---

**`pnpm install` — EACCES permission denied**
```bash
# Çözüm
sudo chown -R $USER:$USER ~/.local/share/pnpm
sudo chown -R $USER:$USER ~/.pnpm-store
pnpm install
```

---

**`pnpm install` — peer dependency conflict**
```bash
# Çözüm
pnpm install --shamefully-hoist
# veya
pnpm install --legacy-peer-deps
```

---

**`docker compose up` — port already in use**
```bash
# Hangi process kullanıyor?
sudo lsof -i :5432    # PostgreSQL için
sudo lsof -i :6379    # Redis için

# Çözüm A: O process'i durdur
sudo kill -9 <PID>

# Çözüm B: docker-compose.yml'de farklı port kullan
# ports: "5433:5432" gibi
```

---

**`pnpm db:migrate` — Can't reach database server**
```bash
# PostgreSQL çalışıyor mu?
docker compose ps postgres
pg_isready -h localhost -p 5432

# Çalışmıyorsa başlat
docker compose up -d postgres
sleep 10
pnpm db:migrate
```

---

**`pnpm db:migrate` — P3009 migration failed**
```bash
# Yarım kalmış migration var
# Geliştirme ortamında:
pnpm db:reset       # DİKKAT: tüm veriyi siler
pnpm db:migrate
pnpm db:seed

# Üretimde ASLA --reset kullanma
# Bunun yerine elle incele:
docker compose exec postgres psql -U davetiyeai -d davetiyeai \
  -c "SELECT * FROM _prisma_migrations ORDER BY finished_at DESC LIMIT 5;"
```

---

### 5.2 Ollama Hataları

---

**`ollama pull` — disk space**
```bash
# Disk durumu
df -h ~/.ollama

# Yer aç
ollama rm <kullanılmayan-model>

# 7B ile devam et (daha az yer)
OLLAMA_MODEL=qwen2.5:7b  # .env'de güncelle
ollama pull qwen2.5:7b
```

---

**Ollama yanıt vermiyor (curl timeout)**
```bash
# Servis durumu
sudo systemctl status ollama

# Yeniden başlat
sudo systemctl restart ollama
sleep 10

# Test
curl -s http://localhost:11434/api/tags | head -c 100
```

---

**Ollama boş yanıt veya anlamsız çıktı**
```bash
# Temperature çok yüksek olabilir — .env'de düşür
OLLAMA_TEMPERATURE=0.7   # varsayılan 0.8

# Model bozulmuş olabilir — sil ve tekrar indir
ollama rm qwen2.5:14b
ollama pull qwen2.5:14b
```

---

**Ollama `CUDA out of memory`**
```bash
# GPU yetersiz — CPU moduna geç
export OLLAMA_NO_GPU=1
sudo systemctl restart ollama

# Ya da daha küçük model
OLLAMA_MODEL=qwen2.5:7b  # .env güncelle
```

---

### 5.3 Uygulama Hataları

---

**Next.js build hatası — Module not found**
```bash
# Cache temizle
rm -rf apps/web/.next
pnpm build

# Hâlâ hata varsa
rm -rf node_modules
pnpm install
pnpm build
```

---

**Fastify başlamıyor — EADDRINUSE port 4000**
```bash
sudo lsof -i :4000
sudo kill -9 <PID>
pnpm dev:api
```

---

**MinIO bağlantı hatası — uygulama loglarında**
```bash
# MinIO çalışıyor mu?
docker compose ps minio
curl -s http://localhost:9000/minio/health/live

# Bucket var mı?
docker run --rm --network host minio/mc \
  alias set local http://localhost:9000 minioadmin minioadmin && \
  mc ls local/davetiyeai

# Yoksa oluştur
mc mb local/davetiyeai
```

---

**BullMQ worker işleri işlemiyor**
```bash
# Redis bağlantısı
redis-cli ping

# Worker process çalışıyor mu?
pgrep -a node | grep worker

# Kuyruktaki işler
redis-cli LLEN bull:pdf-generation:wait
redis-cli LLEN bull:pdf-generation:failed

# Başarısız işleri temizle (geliştirmede)
redis-cli DEL bull:pdf-generation:failed
```

---

**SSE stream bağlanıyor ama token gelmiyor**
```bash
# Ollama stream testi
curl -X POST http://localhost:11434/api/chat \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen2.5:14b","stream":true,"messages":[{"role":"user","content":"Merhaba"}]}' \
  --no-buffer | head -5

# NGINX proxy buffering kapalı mı?
grep -n "proxy_buffering" /etc/nginx/sites-available/davetiyeai
# proxy_buffering off; satırı olmalı
```

---

**PDF üretilmiyor — Puppeteer hatası**
```bash
# Chromium bağımlılıkları
npx puppeteer browsers install chrome

# Sandbox sorunu (root çalışıyorsa)
# pdfService.ts içinde:
# args: ['--no-sandbox', '--disable-setuid-sandbox']

# Worker logları
docker compose logs worker | tail -50
```

---

### 5.4 Veritabanı Hataları

---

**Prisma — `Table does not exist`**
```bash
pnpm db:migrate
# Hâlâ hata:
npx prisma generate
pnpm db:migrate
```

---

**Çok fazla bağlantı — `too many connections`**
```bash
# Mevcut bağlantılar
docker compose exec postgres psql -U davetiyeai -d davetiyeai \
  -c "SELECT count(*) FROM pg_stat_activity;"

# PgBouncer henüz kurulu değilse — bağlantı havuzunu küçült
# apps/api/src/plugins/prisma.ts içinde:
# datasources: { db: { url: DATABASE_URL + "?connection_limit=5" } }
```

---

## 6. Günlük Operasyon Görevleri

### 6.1 Sabah Kontrol Rutini

```bash
# 1. Tüm servisler sağlıklı mı?
bash scripts/health-check.sh

# 2. Disk kullanımı
df -h /opt/davetiyeai
df -h ~/.ollama

# 3. Bellek
free -h

# 4. Geceki yedek başarılı mı?
ls -la /opt/backups/davetiyeai/ | tail -3

# 5. Hata logları (son 24 saat)
docker compose logs --since 24h api | grep -i error | tail -20
docker compose logs --since 24h worker | grep -i error | tail -20
```

### 6.2 Manuel Yedek Al

```bash
bash scripts/backup.sh
ls -la /opt/backups/davetiyeai/ | tail -1
```

### 6.3 Fine-tuning Veri Raporu

```bash
pnpm ft:report
# Çıktıda "FT'ye hazır örnek" sayısını not et
# 200+ olduğunda fine-tuning başlatılabilir
```

---

## 7. Geliştirme Görevleri

### 7.1 Yeni Özellik Başlatma

```bash
# 1. develop'tan güncel al
git checkout develop
git pull origin develop

# 2. Feature branch aç
git checkout -b feature/ozellik-adi

# 3. Testleri çalıştır — hepsi geçmeli
pnpm test

# 4. Geliştir

# 5. Tekrar test et
pnpm test
pnpm lint

# 6. PR aç → develop'a
```

### 7.2 Migration Oluştur

```bash
# Prisma schema'yı düzenle
# sonra:
npx prisma migrate dev --name migration_adi

# Çıktı kontrol et
npx prisma migrate status
# Beklenen: "All migrations have been applied"
```

### 7.3 Yeni Prompt Şablonu Ekle

```
1. packages/prompt-templates/src/ altına ekle
2. AI_PROMPTS.md'yi güncelle
3. Birim testi yaz (bkz. TESTING.md §6.1)
4. Manuel test: curl ile /api/v1/generate/text endpoint'ini çağır
5. Çıktıyı değerlendir — en az 3 farklı parametre kombinasyonu dene
```

---

## 8. Doğrulama Kontrol Listeleri

### 8.1 Kurulum Tamamlandı mı?

```
[ ] PostgreSQL çalışıyor ve davetiyeai DB mevcut
[ ] Tüm tablolar migration ile oluşturuldu
[ ] Seed verileri yüklendi (şablonlar görünüyor)
[ ] Redis çalışıyor, ping → PONG
[ ] MinIO çalışıyor, davetiyeai bucket mevcut
[ ] Ollama çalışıyor, qwen2.5 modeli listede
[ ] Fastify API başladı, /health → tüm servisler ok
[ ] Next.js başladı, localhost:3000 HTML dönüyor
[ ] BullMQ worker çalışıyor (worker log'da "ready" görünüyor)
[ ] /api/v1/health → {"status":"ok"} tüm servisler ok
```

### 8.2 AI Metin Modülü Çalışıyor mu?

```
[ ] Ollama sağlıklı
[ ] POST /api/v1/generate/text → SSE stream başlıyor
[ ] İlk token 10 saniye içinde geliyor
[ ] Stream "done" event ile kapanıyor
[ ] ai_texts tablosuna kayıt yazıldı
[ ] SIFIRDAN modu test edildi
[ ] HAZIR_SABLON modu test edildi
[ ] Dini ton test edildi (rum-30-21 ayeti)
```

### 8.3 PDF Export Çalışıyor mu?

```
[ ] POST /orders/:id/export → 202 ve jobId dönüyor
[ ] BullMQ kuyruğunda iş görünüyor
[ ] Worker işi alıyor (worker logları)
[ ] Puppeteer Chromium başlatıyor
[ ] PDF MinIO'ya yükleniyor
[ ] designs tablosunda pdf_url güncelleniyor
[ ] İndirme URL'si geçerli ve dosya açılıyor
[ ] PDF/X-1a metadata doğru
[ ] Bleed alanı 3mm (PDF boyutu trim + 6mm)
```

### 8.4 Üretim Hazır mı?

```
[ ] .env.production tüm değerler dolu
[ ] NEXTAUTH_SECRET en az 32 karakter
[ ] HTTPS sertifikası geçerli (certbot)
[ ] NGINX konfigürasyonu aktif ve test edildi
[ ] Rate limiting aktif (/auth/ → 5/dk)
[ ] Docker Compose prod dosyası doğru
[ ] restart: unless-stopped tüm servislerde var
[ ] Yedekleme cron job aktif
[ ] İlk yedek başarıyla alındı
[ ] /api/v1/health → tüm servisler ok (üretim URL'sinden)
```

---

## 9. Acil Müdahale

### 9.1 Tüm Sistem Çöktü

```bash
# 1. Ne çalışmıyor?
bash scripts/health-check.sh

# 2. Docker servisleri yeniden başlat
docker compose restart

# 3. 30 saniye bekle
sleep 30
bash scripts/health-check.sh

# 4. Hâlâ sorun varsa sırayla başlat
docker compose up -d postgres
sleep 10
docker compose up -d redis minio
sleep 5
sudo systemctl restart ollama
sleep 10
docker compose up -d api worker web
```

### 9.2 Veritabanı Bozuldu

```bash
# 1. Son yedeği bul
ls -lt /opt/backups/davetiyeai/*.sql.gz | head -3

# 2. DB'yi durdur, yeni oluştur
docker compose stop postgres
docker compose rm -f postgres
docker volume rm davetiyeai_postgres_data
docker compose up -d postgres
sleep 10

# 3. Yedeği geri yükle
gunzip -c /opt/backups/davetiyeai/db_TARIH.sql.gz | \
  docker compose exec -T postgres psql -U davetiyeai davetiyeai

# 4. Doğrula
docker compose exec postgres psql -U davetiyeai -d davetiyeai -c "\dt"
```

### 9.3 Ollama Yanıt Vermiyor — Hızlı Fallback

```bash
# 7B modele geç (daha hızlı, daha az RAM)
ollama pull qwen2.5:7b

# .env güncelle
sed -i 's/OLLAMA_MODEL=qwen2.5:14b/OLLAMA_MODEL=qwen2.5:7b/' .env

# API'yi yeniden başlat
docker compose restart api worker
```

### 9.4 Disk Doldu

```bash
# Nerede yer gidiyor?
du -sh /opt/davetiyeai/* | sort -rh | head -10
du -sh ~/.ollama/models/* | sort -rh | head -5
du -sh /opt/backups/davetiyeai/* | sort -rh | head -10

# Eski yedekleri sil
find /opt/backups/davetiyeai -name "*.sql.gz" -mtime +7 -delete

# Kullanılmayan Docker imajlarını temizle
docker system prune -f

# Eski PDF'leri temizle (MinIO — 90 günden eski)
# mc rm --recursive --older-than 90d local/davetiyeai/pdfs/
```

---

## 10. Dokümantasyon Haritası

Agent hangi belgeye ne için bakacağını buradan anlar.

| Soru | Bakılacak Belge |
|---|---|
| Proje ne yapıyor, genel bakış? | `README.md` |
| Hangi özellikler var, neyi kapsıyor? | `docs/DavetiyeAI_PDR_v1.md` |
| Veritabanı şeması, API mimarisi nasıl? | `docs/DavetiyeAI_TDR_v1.md` |
| Renkler, fontlar, tasarım kuralları? | `docs/DavetiyeAI_Tasarim_Sistemi_v1.md` |
| API endpoint detayları, istek/yanıt örnekleri? | `docs/API_REFERENCE.md` |
| AI prompt şablonları, parametreler, ayetler? | `docs/AI_PROMPTS.md` |
| Matbaacı ve müşteri ilk kurulum akışı? | `docs/ONBOARDING.md` |
| SMS ve e-posta şablonları? | `docs/NOTIFICATIONS.md` |
| Hata mesajları ve boş durum ekranları? | `docs/ERROR_STATES.md` |
| Testleri nasıl yazarım, hangi araçları kullanırım? | `docs/TESTING.md` |
| Sunucuya nasıl kurarım, Docker, NGINX? | `docs/DEPLOYMENT.md` |
| Commit formatı, branch kuralları? | `CONTRIBUTING.md` |
| Bu sistemi ilk kez çalıştırıyorum, ne yapmalıyım? | Bu belge — Bölüm 2 |
| Bir hata aldım, nasıl çözerim? | Bu belge — Bölüm 4 ve 5 |
| Üretim ortamı hazır mı, nasıl doğrularım? | Bu belge — Bölüm 8 |

---

## Temel Hatırlatma

```
Bir görevi tamamladım demek:
  → Komutu çalıştırdım
  → Çıktıyı okudum
  → Doğrulama adımını geçtim
  → Bir sonraki adıma geçtim

Hata aldım demek:
  → Durdum
  → Hatayı logladım
  → Bölüm 5'te çözümü buldum
  → Uyguladım
  → Tekrar denedim
  → Başarılı olana kadar devam ettim
```

---

*DavetiyeAI — Agent Runbook v1.0 — Bu belge yaşayan bir belgedir. Yeni sorun ve çözümler keşfedildikçe güncellenir.*
