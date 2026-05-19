# Bildirim Sistemi

SMS ve e-posta bildirimlerinin tetikleyicileri, şablonları ve teknik altyapısı.

---

## İçindekiler

1. [Bildirim Tetikleyicileri](#1-bildirim-tetikleyicileri)
2. [SMS Şablonları](#2-sms-şablonları)
3. [E-posta Şablonları](#3-e-posta-şablonları)
4. [Teknik Altyapı](#4-teknik-altyapı)
5. [Tercih Yönetimi](#5-tercih-yönetimi)

---

## 1. Bildirim Tetikleyicileri

| Olay | Müşteri SMS | Müşteri E-posta | Matbaacı SMS | Matbaacı Dashboard |
|---|---|---|---|---|
| Sipariş oluşturuldu | ✅ | ✅ | ✅ | ✅ |
| Onay bekleniyor | ✅ (link ile) | ✅ | — | — |
| Müşteri onayladı | — | ✅ | ✅ | ✅ |
| Baskıya gönderildi | ✅ | — | — | — |
| PDF hazır | ✅ | ✅ | ✅ | ✅ |
| Sipariş tamamlandı | ✅ | ✅ | — | ✅ |
| Sipariş iptal edildi | ✅ | ✅ | ✅ | ✅ |
| Telefon doğrulama | ✅ | — | — | — |

---

## 2. SMS Şablonları

SMS metinleri 160 karakter sınırını aşmamalı. Gönderici adı: `DAVETIYEAI`

### 2.1 Müşteri SMS'leri

**Telefon doğrulama**
```
DavetiyeAI dogrulama kodunuz: {KOD}
Bu kodu kimseyle paylasmayiniz.
```

**Sipariş oluşturuldu**
```
Merhaba {AD}, davetiye siparisинiz {MATBAA_ADI} matbaasina iletildi.
Siparis No: {SIPARIS_NO}
Takip: {LINK}
```

**Onay bekleniyor**
```
Merhaba {AD}, davetiye tasariminiz hazir!
Onaylamak icin: {ONAY_LINK}
Link 48 saat gecerlidir.
```

**Baskıya gönderildi**
```
Merhaba {AD}, davetiyeniz baskiya gonderildi.
Tahmini teslim: {TESLIM_TARIHI}
Sorulariniz icin: {MATBAA_TELEFON}
```

**Sipariş tamamlandı**
```
Merhaba {AD}, davetiyeleriniz hazir!
{MATBAA_ADI} - {MATBAA_ADRES}
Hayirli olsun!
```

**Sipariş iptal edildi**
```
Merhaba {AD}, {SIPARIS_NO} nolu siparisинiz iptal edildi.
Bilgi icin: {MATBAA_TELEFON}
```

### 2.2 Matbaacı SMS'leri

**Yeni sipariş**
```
Yeni siparis! {MUSTERI_ADI} - {ADET} adet davetiye.
Panel: {PANEL_LINK}
```

**Müşteri onayladı**
```
{MUSTERI_ADI} davetiyesini onayladi.
Baskiya gecebilirsiniz. Siparis: {SIPARIS_NO}
Panel: {PANEL_LINK}
```

**PDF hazır**
```
{SIPARIS_NO} nolu siparisin PDF'i hazir.
Indir: {PDF_LINK}
```

---

## 3. E-posta Şablonları

E-postalar MJML ile şablonlanır. Gönderici: `noreply@davetiyeai.com`

### 3.1 Ortak E-posta Tasarım Kuralları

- Üst bant: `#B8860B` (altın) arka plan, beyaz DavetiyeAI logosu
- Gövde: `#FAF6EE` (bej-100) zemin
- İçerik kartı: `#FFFEF9` (krem) zemin, `#E8DAC0` kenarlık
- Birincil buton: `#B8860B` zemin, krem metin
- Alt bilgi: matbaa adı, adres, iletişim
- Font: sistem font yığını (sans-serif)
- Maksimum genişlik: 600px

### 3.2 Sipariş Oluşturuldu

```
Konu: Davetiye siparişiniz alındı — {SIPARIS_NO}

Merhaba {AD},

{MATBAA_ADI} üzerinden davetiye siparişiniz başarıyla alındı.

─────────────────────────────
Sipariş Detayları
─────────────────────────────
Sipariş No    : {SIPARIS_NO}
Adet          : {ADET}
Matbaa        : {MATBAA_ADI}
Tahmini Teslim: {TESLIM_TARIHI}
─────────────────────────────

[Siparişimi Takip Et →]

Hayırlı olsun,
DavetiyeAI
```

### 3.3 Onay Bekleniyor

```
Konu: Davetiye tasarımınız hazır, onayınızı bekliyoruz

Merhaba {AD},

Davetiye tasarımınız tamamlandı. Baskıya geçebilmemiz
için aşağıdaki butona tıklayarak onaylamanız gerekiyor.

[Tasarımı İncele ve Onayla →]

⏰ Bu link 48 saat geçerlidir.

Tasarımda değişiklik yapmak isterseniz matbaanızla
iletişime geçebilirsiniz:
{MATBAA_ADI} — {MATBAA_TELEFON}
```

### 3.4 Müşteri Onayladı (Matbaacıya)

```
Konu: ✓ {MUSTERI_ADI} davetiyesini onayladı — {SIPARIS_NO}

Merhaba {MATBAACI_ADI},

{MUSTERI_ADI} davetiye tasarımını onayladı.
Baskıya geçebilirsiniz.

─────────────────────────────
Sipariş    : {SIPARIS_NO}
Müşteri    : {MUSTERI_ADI} — {MUSTERI_TELEFON}
Adet       : {ADET}
Onay Tarihi: {ONAY_TARIHI}
─────────────────────────────

[Siparişi Aç →]   [PDF İndir →]
```

### 3.5 PDF Hazır

```
Konu: Baskıya hazır PDF'iniz hazır — {SIPARIS_NO}

Merhaba {AD},

{SIPARIS_NO} numaralı siparişe ait baskıya hazır PDF
oluşturuldu.

─────────────────────────────
Dosya Bilgileri
─────────────────────────────
Format    : PDF/X-1a
Çözünürlük: 300 DPI
Renk      : CMYK
Bleed     : 3mm
─────────────────────────────

[PDF'i İndir →]

Link 7 gün geçerlidir.
```

### 3.6 Sipariş Tamamlandı (Müşteriye)

```
Konu: 🎊 Davetiyeleriniz hazır!

Merhaba {AD},

Davetiyeleriniz hazır ve teslim almaya hazır.

{MATBAA_ADI}
{MATBAA_ADRES}
{MATBAA_TELEFON}

Çalışma saatleri: {CALISMA_SAATLERI}

Düğününüz hayırlı ve mutlu geçsin!

DavetiyeAI
```

---

## 4. Teknik Altyapı

### 4.1 SMS — Netgsm Entegrasyonu

```typescript
// notifyService.ts
interface SmsParams {
  to:      string;   // +90 ile başlayan numara
  message: string;   // max 160 karakter
}

async function sendSms(params: SmsParams): Promise<void> {
  const response = await fetch('https://api.netgsm.com.tr/sms/send/get', {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  // Netgsm API entegrasyonu
}
```

Ortam değişkenleri:
```bash
SMS_PROVIDER=netgsm
SMS_API_KEY=your-netgsm-key
SMS_API_SECRET=your-netgsm-secret
SMS_SENDER=DAVETIYEAI
```

### 4.2 E-posta — Nodemailer + SMTP

```typescript
interface EmailParams {
  to:       string;
  subject:  string;
  template: string;   // şablon adı
  data:     Record<string, string>;
}

async function sendEmail(params: EmailParams): Promise<void> {
  const transporter = nodemailer.createTransport({
    host:   process.env.SMTP_HOST,
    port:   Number(process.env.SMTP_PORT),
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  // ...
}
```

Ortam değişkenleri:
```bash
SMTP_HOST=mail.your-domain.com
SMTP_PORT=465
SMTP_USER=noreply@davetiyeai.com
SMTP_PASS=your-smtp-password
EMAIL_FROM="DavetiyeAI <noreply@davetiyeai.com>"
```

### 4.3 BullMQ Kuyruk Yapısı

Tüm bildirimler senkron değil, BullMQ kuyruğu üzerinden gönderilir.

```typescript
// notify kuyruğuna iş ekle
await notifyQueue.add('sms', {
  type:     'order-created',
  to:       customer.phone,
  orderId:  order.id,
}, {
  attempts: 3,
  backoff:  { type: 'exponential', delay: 5000 },
});
```

Kuyruk adları:
- `notify:sms` — SMS gönderimleri
- `notify:email` — E-posta gönderimleri
- `notify:dashboard` — Gerçek zamanlı dashboard bildirimleri (SSE)

### 4.4 Şablon Değişken Enjeksiyonu

```typescript
function renderTemplate(template: string, data: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => data[key] || '');
}

// Kullanım
const message = renderTemplate(SMS_TEMPLATES.orderCreated, {
  AD:          order.customer.name,
  SIPARIS_NO:  order.id.slice(0, 8).toUpperCase(),
  MATBAA_ADI:  order.printshop.name,
  LINK:        `${BASE_URL}/orders/${order.id}`,
});
```

---

## 5. Tercih Yönetimi

### 5.1 Müşteri Tercihleri

Müşteri profil sayfasından SMS ve e-posta bildirimlerini ayrı ayrı açıp kapatabilir.

```typescript
interface NotificationPrefs {
  sms: {
    orderUpdates:    boolean;   // varsayılan: true
    approvalReminder: boolean;  // varsayılan: true
  };
  email: {
    orderUpdates:    boolean;   // varsayılan: true
    pdfReady:        boolean;   // varsayılan: true
  };
}
```

### 5.2 Matbaacı Tercihleri

```typescript
interface PrintshopNotificationPrefs {
  sms: {
    newOrder:     boolean;   // varsayılan: true
    customerApproved: boolean; // varsayılan: true
  };
  email: {
    dailySummary: boolean;   // varsayılan: false
    pdfReady:     boolean;   // varsayılan: true
  };
  dashboard: {
    sound:        boolean;   // varsayılan: true
    browserPush:  boolean;   // varsayılan: false (ileride)
  };
}
```

### 5.3 Zorunlu Bildirimler

Aşağıdaki bildirimler kapatılamaz:

- Telefon doğrulama SMS
- Onay linki SMS (müşteriye)
- Sipariş iptali bildirimi

---

*DavetiyeAI — Bildirim Sistemi v1.0*
