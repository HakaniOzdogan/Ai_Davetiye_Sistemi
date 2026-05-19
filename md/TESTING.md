# Test Stratejisi

DavetiyeAI için birim, entegrasyon ve E2E test rehberi.

---

## İçindekiler

1. [Genel Strateji](#1-genel-strateji)
2. [Araçlar ve Kurulum](#2-araçlar-ve-kurulum)
3. [Birim Testler](#3-birim-testler)
4. [Entegrasyon Testleri](#4-entegrasyon-testleri)
5. [E2E Testleri](#5-e2e-testleri)
6. [AI Metin Modülü Testleri](#6-ai-metin-modülü-testleri)
7. [Test Komutları](#7-test-komutları)
8. [CI/CD Entegrasyonu](#8-cicd-entegrasyonu)

---

## 1. Genel Strateji

```
         /\
        /  \          E2E (Playwright)
       /    \         Kritik kullanıcı akışları — 10 senaryo
      /──────\
     /        \       Entegrasyon (Vitest)
    /          \      API route'ları, servisler — 40+ test
   /────────────\
  /              \    Birim (Vitest)
 /────────────────\   Prompt builder, yardımcı fonksiyonlar — 80+ test
```

### Hedef Kapsam

| Katman | Hedef | Öncelikli Alanlar |
|---|---|---|
| Birim | %80+ | Prompt builder, trainingData, editRatio |
| Entegrasyon | %70+ | AI generate, PDF export, auth, sipariş akışı |
| E2E | Kritik yollar | Sipariş oluştur, AI metin üret, PDF indir |

---

## 2. Araçlar ve Kurulum

| Araç | Kullanım |
|---|---|
| Vitest | Birim ve entegrasyon testleri |
| Playwright | E2E testleri |
| Supertest | HTTP endpoint testleri |
| MSW (Mock Service Worker) | Ollama API mock'u |
| Prisma (test DB) | Entegrasyon için izole DB |
| Faker.js | Test verisi üretimi |

### Kurulum

```bash
pnpm install --save-dev vitest @vitest/coverage-v8 playwright @playwright/test supertest msw @faker-js/faker
```

### Test Veritabanı

```bash
# .env.test
DATABASE_URL=postgresql://davetiyeai:test@localhost:5432/davetiyeai_test

# Test DB kur
pnpm db:test:setup
```

---

## 3. Birim Testler

### 3.1 Prompt Builder

```typescript
// apps/api/src/services/__tests__/promptBuilder.test.ts
import { describe, it, expect } from 'vitest';
import { buildUserPrompt, buildSystemPrompt } from '../promptBuilder';

const baseParams = {
  mod:       'SIFIRDAN' as const,
  damat:     'Ahmet Yılmaz',
  gelin:     'Ayşe Kaya',
  damatAile: 'Mehmet ve Fatma Yılmaz',
  gelinAile: 'Ali ve Zeynep Kaya',
  nikah:     { tarih: '15 Haziran 2025', saat: '14:00', mekan: 'Belediye Nikah Salonu' },
  dugun:     { tarih: '15 Haziran 2025', saat: '19:00', mekan: 'Grand Hotel Antalya' },
  ton:       'resmi' as const,
  dil:       'Türkçe' as const,
  dini:      'laik' as const,
  adet:      1,
};

describe('buildSystemPrompt', () => {
  it('genel kuralları içermeli', () => {
    const prompt = buildSystemPrompt();
    expect(prompt).toContain('davetiye');
    expect(prompt).toContain('KURALLAR');
  });
});

describe('buildUserPrompt - SIFIRDAN modu', () => {
  it('tüm bilgileri içermeli', () => {
    const prompt = buildUserPrompt(baseParams);
    expect(prompt).toContain('Ahmet Yılmaz');
    expect(prompt).toContain('Ayşe Kaya');
    expect(prompt).toContain('15 Haziran 2025');
    expect(prompt).toContain('Grand Hotel Antalya');
  });

  it('mekan bilgisi değiştirilmeden geçmeli', () => {
    const prompt = buildUserPrompt(baseParams);
    expect(prompt).toContain('Belediye Nikah Salonu');
    expect(prompt).toContain('Grand Hotel Antalya');
  });

  it('alternatif sayısını içermeli', () => {
    const prompt = buildUserPrompt({ ...baseParams, adet: 3 });
    expect(prompt).toContain('3');
  });
});

describe('buildUserPrompt - HAZIR_SABLON modu', () => {
  it('şablon metnini içermeli', () => {
    const prompt = buildUserPrompt({
      ...baseParams,
      mod: 'HAZIR_SABLON',
      sablon: '[damat] ile [gelin] sizi düğünlerine davet ediyor.',
    });
    expect(prompt).toContain('[damat] ile [gelin]');
    expect(prompt).toContain('yer tutucuları');
  });
});
```

### 3.2 Edit Ratio Hesaplama

```typescript
// apps/api/src/services/__tests__/trainingData.test.ts
import { describe, it, expect } from 'vitest';
import { levenshteinRatio } from '../trainingData';

describe('levenshteinRatio', () => {
  it('aynı metinler için 0 döndürmeli', () => {
    expect(levenshteinRatio('merhaba', 'merhaba')).toBe(0);
  });

  it('tamamen farklı metinler için 1 döndürmeli', () => {
    const ratio = levenshteinRatio('aaa', 'bbb');
    expect(ratio).toBe(1);
  });

  it('boş string için 1 döndürmeli', () => {
    expect(levenshteinRatio('merhaba', '')).toBe(1);
  });

  it('küçük değişiklik için düşük oran döndürmeli', () => {
    const ratio = levenshteinRatio(
      'Değerli misafirlerimiz',
      'Değerli misafirlerimiz,'
    );
    expect(ratio).toBeLessThan(0.05);
  });
});
```

### 3.3 Dini Ton — Ayet Seçimi

```typescript
// packages/prompt-templates/src/__tests__/diniPrompt.test.ts
import { describe, it, expect } from 'vitest';
import { ayetSec, AYETLER } from '../diniPrompt';

describe('ayetSec', () => {
  it('ID ile belirli ayet dönmeli', () => {
    const ayet = ayetSec('resmi', 'rum-30-21');
    expect(ayet.id).toBe('rum-30-21');
    expect(ayet.sure).toBe('Rum Suresi');
  });

  it('ton uyumlu ayet seçmeli', () => {
    const ayet = ayetSec('siirsek');
    expect(ayet.uygunTon).toContain('siirsek');
  });

  it('bilinmeyen ID için varsayılan dönmeli', () => {
    const ayet = ayetSec('resmi', 'bilinmeyen-id');
    expect(ayet).toBeDefined();
    expect(AYETLER).toContain(ayet);
  });
});
```

---

## 4. Entegrasyon Testleri

### 4.1 AI Generate Endpoint

```typescript
// apps/api/src/__tests__/routes/generate.test.ts
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../../app';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

// Ollama API mock
const server = setupServer(
  http.post('http://localhost:11434/api/chat', () => {
    const stream = new ReadableStream({
      start(controller) {
        const tokens = ['Değerli', ' misafirlerimiz,', ' sizi', ' düğünümüze', ' davet', ' ediyoruz.'];
        tokens.forEach(t => {
          controller.enqueue(JSON.stringify({ message: { content: t } }) + '\n');
        });
        controller.enqueue(JSON.stringify({ done: true }) + '\n');
        controller.close();
      }
    });
    return new HttpResponse(stream, {
      headers: { 'Content-Type': 'application/x-ndjson' }
    });
  })
);

beforeAll(() => server.listen());
afterAll(() => server.close());

describe('POST /api/v1/generate/text', () => {
  it('SSE stream döndürmeli', async () => {
    const app = await buildApp();
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/generate/text',
      headers: { Authorization: 'Bearer valid-token' },
      payload: {
        orderId: 'test-order-id',
        mod: 'SIFIRDAN',
        damat: 'Ahmet', gelin: 'Ayşe',
        nikah: { tarih: '15 Haziran', saat: '14:00', mekan: 'Test Salon' },
        dugun: { tarih: '15 Haziran', saat: '19:00', mekan: 'Test Hotel' },
        ton: 'resmi', dil: 'Türkçe', dini: 'laik', adet: 1,
      }
    });
    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toContain('text/event-stream');
  });

  it('Ollama çevrimdışıysa 503 dönmeli', async () => {
    server.use(
      http.post('http://localhost:11434/api/chat', () => {
        return HttpResponse.error();
      })
    );
    // ... test devamı
  });
});
```

### 4.2 Sipariş Akışı

```typescript
// apps/api/src/__tests__/routes/orders.test.ts
describe('Sipariş durum makinesi', () => {
  it('DRAFT → AWAITING_APPROVAL geçişi geçerli', async () => {
    // sipariş oluştur, durum güncelle, yanıtı doğrula
  });

  it('COMPLETED → DRAFT geçişi geçersiz, 400 dönmeli', async () => {
    // geçersiz durum geçişi test et
  });

  it('Müşteri başkasının siparişini onaylayamaz, 403 dönmeli', async () => {
    // yetki kontrolü test et
  });
});
```

### 4.3 RBAC

```typescript
describe('Rol tabanlı erişim kontrolü', () => {
  it('CUSTOMER /templates POST yapamaz, 403 dönmeli', async () => { ... });
  it('PRINTSHOP_STAFF /templates POST yapabilir', async () => { ... });
  it('CUSTOMER başka müşterinin siparişini göremez, 403 dönmeli', async () => { ... });
  it('JWT olmadan tüm korumalı endpoint\'ler 401 dönmeli', async () => { ... });
});
```

---

## 5. E2E Testleri

### 5.1 Kritik Senaryo Listesi

| No | Senaryo | Öncelik |
|---|---|---|
| E2E-01 | Matbaacı kayıt ve onboarding | Yüksek |
| E2E-02 | Müşteri adına sipariş oluşturma (matbaacı) | Yüksek |
| E2E-03 | AI metin üretimi — SIFIRDAN modu | Yüksek |
| E2E-04 | Müşteri self-servis sipariş akışı | Yüksek |
| E2E-05 | Dijital onay akışı | Yüksek |
| E2E-06 | PDF üretimi ve indirme | Yüksek |
| E2E-07 | Dini ton ile metin üretimi | Orta |
| E2E-08 | Şablon galerisi filtreleme | Orta |
| E2E-09 | Sipariş durum güncelleme | Orta |
| E2E-10 | Oturum süresi dolması ve yenileme | Düşük |

### 5.2 Örnek E2E Testi

```typescript
// apps/web/e2e/order-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Sipariş oluşturma akışı', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name=phone]', '+905551234567');
    await page.fill('[name=password]', 'test-password');
    await page.click('[type=submit]');
    await page.waitForURL('/dashboard');
  });

  test('E2E-02: Matbaacı müşteri adına sipariş oluşturabilmeli', async ({ page }) => {
    await page.click('text=Yeni Sipariş');
    await page.fill('[name=customerName]', 'Fatma Test');
    await page.fill('[name=customerPhone]', '+905559876543');
    await page.fill('[name=groomName]', 'Ahmet Yılmaz');
    await page.fill('[name=brideName]', 'Ayşe Kaya');

    await page.click('text=İleri');

    // Şablon seç
    await page.click('[data-testid=template-card]:first-child');
    await page.click('text=Bu Şablonu Seç');

    // AI metin üret
    await page.click('text=Sıfırdan Oluştur');
    await page.click('text=Metin Oluştur');

    // Stream tamamlanana kadar bekle
    await page.waitForSelector('[data-testid=stream-done]', { timeout: 30000 });

    // Onaya gönder
    await page.click('text=Onaya Gönder');
    await expect(page.locator('[data-testid=order-status]')).toHaveText('Onay Bekliyor');
  });

  test('E2E-06: PDF üretimi başlatılabilmeli', async ({ page }) => {
    await page.goto('/orders/test-approved-order');
    await page.click('text=PDF Oluştur');

    await expect(page.locator('[data-testid=pdf-status]'))
      .toHaveText('PDF hazırlanıyor...', { timeout: 5000 });
  });
});
```

### 5.3 Playwright Konfigürasyonu

```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './apps/web/e2e',
  fullyParallel: false,  // sipariş akışı sıralı çalışmalı
  retries: 1,
  use: {
    baseURL: 'http://localhost:3000',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
  },
});
```

---

## 6. AI Metin Modülü Testleri

### 6.1 Prompt Kalitesi Kontrolleri

```typescript
describe('Prompt kalitesi', () => {
  it('Mekan bilgisi prompt içinde değiştirilmemeli', () => {
    const prompt = buildUserPrompt({ ...params, nikah: { mekan: 'Özel Test Mekanı' } });
    expect(prompt).toContain('Özel Test Mekanı');
    // Model bu metni değiştirmemeli — runtime testinde doğrulanır
  });

  it('Dini ayet kaynağı prompt içinde yer almalı', () => {
    const prompt = buildDiniUserPrompt({ ...params, dini: 'dini-ayetli', ayetId: 'rum-30-21' });
    expect(prompt).toContain('Rum Suresi');
    expect(prompt).toContain('30:21');
  });

  it('Laik mod ayet içermemeli', () => {
    const prompt = buildUserPrompt({ ...params, dini: 'laik' });
    expect(prompt).not.toContain('Sure');
    expect(prompt).not.toContain('ayet');
  });
});
```

### 6.2 Fine-tuning Veri Kalitesi

```typescript
describe('Fine-tuning veri kalitesi', () => {
  it('edit_ratio 0.0 olduğunda accepted_without_edit true olmalı', async () => {
    const result = await updateFinalText(testId, originalText);
    expect(result.editRatio).toBe(0);
    expect(result.acceptedWithoutEdit).toBe(true);
  });

  it('edit_ratio > 0.15 olan kayıtlar export dışı kalmalı', async () => {
    // yüksek edit_ratio'lu kayıt ekle
    // export et
    // bu kaydın JSONL'de olmadığını doğrula
  });
});
```

---

## 7. Test Komutları

```bash
# Tüm testler
pnpm test

# Birim testler
pnpm test:unit

# Entegrasyon testler
pnpm test:integration

# E2E testler
pnpm test:e2e

# Kapsam raporu
pnpm test:coverage

# İzleme modunda (geliştirme sırasında)
pnpm test:watch

# Belirli dosya
pnpm test promptBuilder.test.ts

# Belirli test
pnpm test -t "ayet seçmeli"

# E2E — belirli senaryo
pnpm test:e2e --grep "PDF üretimi"

# E2E — görünür tarayıcıda
pnpm test:e2e --headed
```

---

## 8. CI/CD Entegrasyonu

### GitHub Actions

```yaml
# .github/workflows/test.yml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_DB: davetiyeai_test
          POSTGRES_USER: davetiyeai
          POSTGRES_PASSWORD: test
        ports:
          - 5432:5432
      redis:
        image: redis:7-alpine
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'

      - run: pnpm install
      - run: pnpm db:test:setup
      - run: pnpm test:unit
      - run: pnpm test:integration
      - run: pnpm test:coverage

      - name: Kapsam raporu yükle
        uses: codecov/codecov-action@v4
```

### Engelleme Koşulları

PR aşağıdaki testleri geçmeden `develop`'a merge edilemez:

- Tüm birim testler
- Tüm entegrasyon testler
- Kapsam > %70
- Lint hatasız

E2E testler yalnızca `main`'e merge öncesinde zorunludur.

---

*DavetiyeAI — Test Stratejisi v1.0*
