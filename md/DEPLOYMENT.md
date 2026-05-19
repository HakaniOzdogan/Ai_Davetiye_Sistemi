# Dağıtım ve DevOps

Sunucu kurulumu, Docker yapılandırması, Ollama model yönetimi ve üretim ortamı rehberi.

---

## İçindekiler

1. [Sunucu Gereksinimleri](#1-sunucu-gereksinimleri)
2. [Geliştirme Ortamı Kurulumu](#2-geliştirme-ortamı-kurulumu)
3. [Üretim Ortamı Kurulumu](#3-üretim-ortamı-kurulumu)
4. [Ollama ve Model Yönetimi](#4-ollama-ve-model-yönetimi)
5. [NGINX Yapılandırması](#5-nginx-yapılandırması)
6. [Ortam Değişkenleri](#6-ortam-değişkenleri)
7. [Yedekleme ve Geri Yükleme](#7-yedekleme-ve-geri-yükleme)
8. [İzleme ve Log Yönetimi](#8-i̇zleme-ve-log-yönetimi)
9. [Güncelleme Prosedürü](#9-güncelleme-prosedürü)

---

## 1. Sunucu Gereksinimleri

### Minimum

| Bileşen | Değer |
|---|---|
| CPU | 8 core |
| RAM | 16 GB |
| Disk | 100 GB SSD |
| GPU | Opsiyonel |
| OS | Ubuntu 22.04 LTS |
| Ağ | 100 Mbps |

### Önerilen (Qwen 2.5 14B için)

| Bileşen | Değer |
|---|---|
| CPU | 16 core |
| RAM | 32 GB |
| Disk | 500 GB NVMe |
| GPU | 8 GB VRAM (NVIDIA) |
| OS | Ubuntu 22.04 LTS |

### Port Gereksinimleri

| Port | Servis | Erişim |
|---|---|---|
| 80 | NGINX (HTTP → HTTPS yönlendirme) | Dış |
| 443 | NGINX (HTTPS) | Dış |
| 3000 | Next.js | İç (NGINX proxy) |
| 4000 | Fastify API | İç (NGINX proxy) |
| 5432 | PostgreSQL | İç |
| 6379 | Redis | İç |
| 9000 | MinIO API | İç |
| 9001 | MinIO Console | İç (VPN ile) |
| 11434 | Ollama | İç |

---

## 2. Geliştirme Ortamı Kurulumu

### Ön Koşullar

```bash
# Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# pnpm
npm install -g pnpm

# Docker & Compose
curl -fsSL https://get.docker.com | sh
sudo apt-get install -y docker-compose-plugin

# Ollama
curl -fsSL https://ollama.ai/install.sh | sh
```

### Kurulum

```bash
git clone https://github.com/your-org/davetiyeai.git
cd davetiyeai

pnpm install

cp .env.example .env
# .env dosyasını düzenle

# Altyapı servislerini başlat
docker compose up -d postgres redis minio

# MinIO bucket oluştur
pnpm minio:setup

# Veritabanı kur
pnpm db:migrate
pnpm db:seed

# Ollama modeli indir
ollama pull qwen2.5:14b

# Geliştirme başlat
pnpm dev
```

### Docker Compose (Geliştirme)

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: davetiyeai
      POSTGRES_USER: davetiyeai
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"

  minio:
    image: minio/minio
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_ACCESS_KEY}
      MINIO_ROOT_PASSWORD: ${MINIO_SECRET_KEY}
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"
      - "9001:9001"

volumes:
  postgres_data:
  redis_data:
  minio_data:
```

---

## 3. Üretim Ortamı Kurulumu

### Sunucu Hazırlığı

```bash
# Sistem güncellemesi
sudo apt-get update && sudo apt-get upgrade -y

# Temel araçlar
sudo apt-get install -y curl git build-essential

# Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
npm install -g pnpm

# Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Ollama
curl -fsSL https://ollama.ai/install.sh | sh
sudo systemctl enable ollama
sudo systemctl start ollama

# NGINX
sudo apt-get install -y nginx certbot python3-certbot-nginx
```

### Üretim Docker Compose

```yaml
# docker-compose.prod.yml
services:
  web:
    build:
      context: ./apps/web
      dockerfile: ../../docker/Dockerfile.web
    environment:
      NODE_ENV: production
    restart: unless-stopped

  api:
    build:
      context: ./apps/api
      dockerfile: ../../docker/Dockerfile.api
    environment:
      NODE_ENV: production
    restart: unless-stopped
    depends_on:
      - postgres
      - redis

  worker:
    build:
      context: ./apps/api
      dockerfile: ../../docker/Dockerfile.worker
    command: node dist/workers/index.js
    restart: unless-stopped
    depends_on:
      - redis
      - postgres

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: davetiyeai
      POSTGRES_USER: davetiyeai
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD} --appendonly yes
    volumes:
      - redis_data:/data
    restart: unless-stopped

  minio:
    image: minio/minio
    command: server /data
    environment:
      MINIO_ROOT_USER: ${MINIO_ACCESS_KEY}
      MINIO_ROOT_PASSWORD: ${MINIO_SECRET_KEY}
    volumes:
      - minio_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  minio_data:
```

### İlk Yayın

```bash
# Repoyu kopyala
git clone https://github.com/your-org/davetiyeai.git /opt/davetiyeai
cd /opt/davetiyeai

# Üretim env
cp .env.example .env.production
# .env.production dosyasını düzenle

# SSL sertifikası
sudo certbot --nginx -d davetiyeai.yourdomain.com

# Derle ve başlat
pnpm build
docker compose -f docker-compose.prod.yml --env-file .env.production up -d

# Migration
docker compose -f docker-compose.prod.yml exec api pnpm db:migrate
docker compose -f docker-compose.prod.yml exec api pnpm db:seed

# Ollama modeli
ollama pull qwen2.5:14b
```

---

## 4. Ollama ve Model Yönetimi

### Model Kurulumu

```bash
# Önerilen model
ollama pull qwen2.5:14b

# Minimum (düşük RAM için)
ollama pull qwen2.5:7b

# Yüklü modelleri listele
ollama list

# Model bilgisi
ollama show qwen2.5:14b
```

### Performans Rehberi

| Donanım | Önerilen Model | Beklenen Süre |
|---|---|---|
| 8 GB RAM, CPU only | qwen2.5:7b | ~15 sn / üretim |
| 16 GB RAM, CPU only | qwen2.5:14b | ~25 sn / üretim |
| 16 GB RAM + 8 GB GPU | qwen2.5:14b | ~6 sn / üretim |
| 32 GB RAM + 16 GB GPU | qwen2.5:32b | ~8 sn / üretim |

### Ollama Servis Yönetimi

```bash
sudo systemctl status ollama    # durum
sudo systemctl restart ollama   # yeniden başlat
sudo journalctl -u ollama -f    # loglar

# Sağlık kontrolü
curl http://localhost:11434/api/tags
```

### Model Güncelleme

```bash
# Yeni versiyon indir
ollama pull qwen2.5:14b

# Eski versiyonu sil (opsiyonel)
ollama rm qwen2.5:7b
```

---

## 5. NGINX Yapılandırması

```nginx
server {
    listen 80;
    server_name davetiyeai.yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name davetiyeai.yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/davetiyeai.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/davetiyeai.yourdomain.com/privkey.pem;

    # Güvenlik başlıkları
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=60r/m;
    limit_req_zone $binary_remote_addr zone=auth:10m rate=5r/m;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://localhost:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Auth rate limit
    location /api/v1/auth/ {
        limit_req zone=auth burst=5 nodelay;
        proxy_pass http://localhost:4000;
        proxy_set_header Host $host;
    }

    # SSE (AI streaming)
    location /api/v1/generate/ {
        proxy_pass http://localhost:4000;
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 60s;
        proxy_set_header Connection '';
        proxy_http_version 1.1;
        chunked_transfer_encoding on;
    }

    client_max_body_size 25M;
}
```

---

## 6. Ortam Değişkenleri

```bash
# ─── Veritabanı ───────────────────────────────────────
DATABASE_URL=postgresql://davetiyeai:PASSWORD@localhost:5432/davetiyeai
DB_PASSWORD=guclu-sifre-buraya

# ─── Redis ────────────────────────────────────────────
REDIS_URL=redis://:PASSWORD@localhost:6379
REDIS_PASSWORD=guclu-sifre-buraya

# ─── MinIO ────────────────────────────────────────────
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minio-access-key
MINIO_SECRET_KEY=minio-secret-key
MINIO_BUCKET=davetiyeai

# ─── Ollama ───────────────────────────────────────────
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:14b

# ─── Auth ─────────────────────────────────────────────
NEXTAUTH_SECRET=en-az-32-karakter-rastgele-string
NEXTAUTH_URL=https://davetiyeai.yourdomain.com
JWT_SECRET=baska-bir-guclu-string

# ─── SMS (Netgsm) ─────────────────────────────────────
SMS_PROVIDER=netgsm
SMS_API_KEY=netgsm-api-key
SMS_API_SECRET=netgsm-api-secret
SMS_SENDER=DAVETIYEAI

# ─── E-posta ──────────────────────────────────────────
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=465
SMTP_USER=noreply@davetiyeai.com
SMTP_PASS=smtp-sifre
EMAIL_FROM="DavetiyeAI <noreply@davetiyeai.com>"

# ─── Uygulama ─────────────────────────────────────────
NODE_ENV=production
API_PORT=4000
BASE_URL=https://davetiyeai.yourdomain.com
```

---

## 7. Yedekleme ve Geri Yükleme

### Otomatik Yedekleme (Cron)

```bash
# /opt/davetiyeai/scripts/backup.sh
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups/davetiyeai"
mkdir -p $BACKUP_DIR

# PostgreSQL yedek
docker compose exec -T postgres pg_dump \
  -U davetiyeai davetiyeai | gzip > "$BACKUP_DIR/db_$DATE.sql.gz"

# Eski yedekleri temizle (30 günden eski)
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete

echo "Yedek tamamlandı: $BACKUP_DIR/db_$DATE.sql.gz"
```

```bash
# Cron kaydı (her gece 02:00)
0 2 * * * /opt/davetiyeai/scripts/backup.sh >> /var/log/davetiyeai-backup.log 2>&1
```

### Geri Yükleme

```bash
# PostgreSQL geri yükleme
gunzip -c /opt/backups/davetiyeai/db_20250515_020000.sql.gz | \
  docker compose exec -T postgres psql -U davetiyeai davetiyeai
```

---

## 8. İzleme ve Log Yönetimi

### Sağlık Kontrolü

```bash
# API sağlık
curl https://davetiyeai.yourdomain.com/api/v1/health

# Konteyner durumları
docker compose -f docker-compose.prod.yml ps

# Ollama
curl http://localhost:11434/api/tags
```

### Loglar

```bash
# Tüm servis logları
docker compose logs -f

# Yalnızca API
docker compose logs -f api

# NGINX
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# Ollama
sudo journalctl -u ollama -f
```

### Disk Kullanımı

```bash
# MinIO veri
du -sh /var/lib/docker/volumes/davetiyeai_minio_data

# PostgreSQL veri
du -sh /var/lib/docker/volumes/davetiyeai_postgres_data

# Ollama modeller
du -sh ~/.ollama/models
```

---

## 9. Güncelleme Prosedürü

```bash
cd /opt/davetiyeai

# 1. Yedek al
./scripts/backup.sh

# 2. Yeni kodu çek
git pull origin main

# 3. Bağımlılıkları güncelle
pnpm install

# 4. Derle
pnpm build

# 5. Konteynerları güncelle
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d

# 6. Migration (varsa)
docker compose -f docker-compose.prod.yml exec api pnpm db:migrate

# 7. Sağlık kontrolü
curl https://davetiyeai.yourdomain.com/api/v1/health
```

---

*DavetiyeAI — Dağıtım Rehberi v1.0*
