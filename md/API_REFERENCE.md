# API Referansı

DavetiyeAI Fastify REST API — v1

---

## Genel Kurallar

```
Base URL      : http://localhost:4000/api/v1
İçerik tipi  : application/json; charset=utf-8
Kimlik doğ.  : Authorization: Bearer <jwt>
Sayfalama    : ?page=1&limit=20
Tarih formatı: ISO 8601 (2025-06-15T14:00:00.000Z)
```

### Hata Formatı

```json
{
  "error": {
    "code": "ORDER_NOT_FOUND",
    "message": "Sipariş bulunamadı."
  }
}
```

### Başarı Formatı

```json
{
  "data": { ... },
  "meta": { "page": 1, "limit": 20, "total": 87 }
}
```

---

## Auth

### `POST /auth/register`

Yeni kullanıcı kaydı.

**İstek:**
```json
{
  "name": "Ahmet Demir",
  "phone": "+905551234567",
  "email": "ahmet@matbaa.com",
  "password": "gizlisifre123",
  "role": "PRINTSHOP_STAFF",
  "printshopId": "uuid-printshop"
}
```

**Yanıt `201`:**
```json
{
  "data": {
    "id": "uuid-user",
    "name": "Ahmet Demir",
    "phone": "+905551234567",
    "role": "PRINTSHOP_STAFF"
  }
}
```

---

### `POST /auth/login`

**İstek:**
```json
{
  "phone": "+905551234567",
  "password": "gizlisifre123"
}
```

**Yanıt `200`:**
```json
{
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "user": {
      "id": "uuid-user",
      "name": "Ahmet Demir",
      "role": "PRINTSHOP_STAFF",
      "printshopId": "uuid-printshop"
    }
  }
}
```

---

### `POST /auth/refresh`

**İstek:**
```json
{ "refreshToken": "eyJ..." }
```

**Yanıt `200`:**
```json
{ "data": { "accessToken": "eyJ..." } }
```

---

### `POST /auth/logout`

**Yanıt `204`:** (gövde yok)

---

### `POST /auth/otp/send`

SMS doğrulama kodu gönder.

**İstek:**
```json
{ "phone": "+905551234567" }
```

**Yanıt `200`:**
```json
{ "data": { "expiresIn": 300 } }
```

---

### `POST /auth/otp/verify`

**İstek:**
```json
{ "phone": "+905551234567", "code": "123456" }
```

**Yanıt `200`:**
```json
{ "data": { "verified": true } }
```

---

## Siparişler

### `GET /orders`

Rol'e göre filtrelenmiş sipariş listesi.

**Query parametreleri:**
- `status` — `DRAFT | AWAITING_APPROVAL | APPROVED | PRINTING | COMPLETED | CANCELLED`
- `page`, `limit`
- `search` — müşteri adı veya sipariş no

**Yanıt `200`:**
```json
{
  "data": [
    {
      "id": "uuid-order",
      "status": "AWAITING_APPROVAL",
      "quantity": 200,
      "deliveryDate": "2025-06-20T00:00:00.000Z",
      "createdAt": "2025-05-15T14:32:00.000Z",
      "customer": { "id": "uuid", "name": "Fatma Yıldız", "phone": "+90555..." },
      "template": { "id": "uuid", "name": "Klasik Altın", "thumbnailUrl": "..." }
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 14 }
}
```

---

### `POST /orders`

Yeni sipariş oluştur.

**İstek:**
```json
{
  "customerId": "uuid-customer",
  "templateId": "uuid-template",
  "quantity": 200,
  "deliveryDate": "2025-06-20",
  "notes": "Altın baskı tercih edilir"
}
```

**Yanıt `201`:**
```json
{
  "data": {
    "id": "uuid-order",
    "status": "DRAFT",
    "quantity": 200,
    "createdAt": "..."
  }
}
```

---

### `GET /orders/:id`

**Yanıt `200`:**
```json
{
  "data": {
    "id": "uuid-order",
    "status": "AWAITING_APPROVAL",
    "quantity": 200,
    "deliveryDate": "2025-06-20T00:00:00.000Z",
    "notes": "Altın baskı tercih edilir",
    "createdAt": "...",
    "customer": { "id": "...", "name": "Fatma Yıldız", "phone": "+90555..." },
    "printshop": { "id": "...", "name": "Örnek Matbaa", "phone": "..." },
    "template": { "id": "...", "name": "Klasik Altın", "thumbnailUrl": "..." },
    "design": {
      "id": "...",
      "previewUrl": "https://minio.../preview.jpg",
      "pdfUrl": null,
      "version": 2,
      "updatedAt": "..."
    }
  }
}
```

---

### `PATCH /orders/:id/status`

Sipariş durumunu güncelle. Yalnızca matbaacı.

**İstek:**
```json
{ "status": "PRINTING" }
```

**Yanıt `200`:**
```json
{ "data": { "id": "...", "status": "PRINTING", "updatedAt": "..." } }
```

---

### `POST /orders/:id/approve`

Dijital onay ver. Yalnızca sipariş sahibi müşteri.

**Yanıt `200`:**
```json
{ "data": { "id": "...", "status": "APPROVED", "approvedAt": "..." } }
```

---

### `POST /orders/:id/export`

PDF üretimini başlat. BullMQ kuyruğuna eklenir.

**Yanıt `202`:**
```json
{
  "data": {
    "jobId": "bull-job-id",
    "message": "PDF hazırlanıyor. Hazır olduğunda bildirim gönderilecek.",
    "estimatedSeconds": 20
  }
}
```

---

## AI Metin Üretimi

### `POST /generate/text`

**SSE (Server-Sent Events) stream döner.**

`Content-Type: text/event-stream`

**İstek:**
```json
{
  "orderId": "uuid-order",
  "mod": "SIFIRDAN",
  "damat": "Ahmet Yılmaz",
  "gelin": "Ayşe Kaya",
  "damatAile": "Mehmet ve Fatma Yılmaz",
  "gelinAile": "Ali ve Zeynep Kaya",
  "nikah": {
    "tarih": "15 Haziran 2025",
    "saat": "14:00",
    "mekan": "Belediye Nikah Salonu"
  },
  "dugun": {
    "tarih": "15 Haziran 2025",
    "saat": "19:00",
    "mekan": "Grand Hotel Antalya"
  },
  "ton": "resmi",
  "dil": "Türkçe",
  "dini": "laik",
  "adet": 2
}
```

**SSE Stream:**
```
data: {"type":"start","aiTextId":"uuid-aitext"}

data: {"type":"token","content":"Değerli"}

data: {"type":"token","content":" misafirlerimiz,"}

data: {"type":"done","fullText":"...tam metin...","durationMs":5200}
```

---

### `POST /generate/text/:aiTextId/finalize`

Kullanıcı onayını kaydet.

**İstek:**
```json
{ "finalText": "Değerli misafirlerimiz..." }
```

**Yanıt `200`:**
```json
{
  "data": {
    "id": "uuid-aitext",
    "editRatio": 0.03,
    "acceptedWithoutEdit": true
  }
}
```

---

### `POST /generate/text/:aiTextId/rate`

Kalite puanı ver (1–5).

**İstek:**
```json
{ "score": 5 }
```

**Yanıt `200`:**
```json
{ "data": { "id": "uuid-aitext", "qualityScore": 5 } }
```

---

## Tasarım

### `GET /designs/:orderId`

**Yanıt `200`:**
```json
{
  "data": {
    "id": "uuid-design",
    "orderId": "uuid-order",
    "layoutData": {
      "version": 3,
      "canvas": { "width": 148, "height": 210, "unit": "mm", "bleed": 3 },
      "background": { "color": "#FFF8E8", "imageUrl": null },
      "elements": [...]
    },
    "previewUrl": "https://minio.../preview.jpg",
    "pdfUrl": null,
    "version": 3,
    "updatedAt": "..."
  }
}
```

---

### `PUT /designs/:orderId`

Tasarımı kaydet.

**İstek:**
```json
{
  "layoutData": {
    "version": 4,
    "canvas": { "width": 148, "height": 210, "unit": "mm", "bleed": 3 },
    "background": { "color": "#FFF8E8", "imageUrl": null },
    "elements": [...]
  }
}
```

**Yanıt `200`:**
```json
{
  "data": {
    "id": "uuid-design",
    "version": 4,
    "previewUrl": "https://minio.../preview-v4.jpg",
    "updatedAt": "..."
  }
}
```

---

### `GET /designs/:orderId/preview`

Anlık önizleme URL'si döner.

**Yanıt `200`:**
```json
{
  "data": {
    "previewUrl": "https://minio.../preview.jpg",
    "generatedAt": "..."
  }
}
```

---

## Şablonlar

### `GET /templates`

**Query parametreleri:**
- `category` — `klasik | modern | romantik | geleneksel | dini`
- `search`
- `isPublic` — `true | false`
- `page`, `limit`

**Yanıt `200`:**
```json
{
  "data": [
    {
      "id": "uuid-template",
      "name": "Klasik Altın",
      "category": "klasik",
      "thumbnailUrl": "https://minio.../thumb.jpg",
      "isPublic": true,
      "createdAt": "..."
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 45 }
}
```

---

### `POST /templates`

Yeni şablon yükle. Yalnızca matbaacı.

**İstek:** `multipart/form-data`

```
name        : "Özel Şablon 1"
category    : "klasik"
isPublic    : false
file        : <dosya>
thumbnail   : <thumbnail dosyası>
```

**Yanıt `201`:**
```json
{
  "data": {
    "id": "uuid-template",
    "name": "Özel Şablon 1",
    "fileUrl": "https://minio.../template.json",
    "thumbnailUrl": "https://minio.../thumb.jpg"
  }
}
```

---

### `DELETE /templates/:id`

Şablon sil. Yalnızca şablonu oluşturan matbaacı.

**Yanıt `204`:** (gövde yok)

---

## Matbaa

### `GET /printshops/me`

Giriş yapan matbaacının matbaa bilgileri.

**Yanıt `200`:**
```json
{
  "data": {
    "id": "uuid-printshop",
    "name": "Örnek Matbaa",
    "address": "Antalya, Türkiye",
    "logoUrl": "https://minio.../logo.png",
    "active": true,
    "selfServiceUrl": "https://davetiyeai.com/order/ornek-matbaa"
  }
}
```

---

### `PATCH /printshops/me`

Matbaa bilgilerini güncelle.

**İstek:**
```json
{
  "name": "Yeni Matbaa Adı",
  "address": "Yeni adres"
}
```

**Yanıt `200`:**
```json
{ "data": { "id": "...", "name": "Yeni Matbaa Adı", "updatedAt": "..." } }
```

---

## Kullanıcı

### `GET /users/me`

Giriş yapan kullanıcının profili.

**Yanıt `200`:**
```json
{
  "data": {
    "id": "uuid-user",
    "name": "Ahmet Demir",
    "phone": "+905551234567",
    "email": "ahmet@matbaa.com",
    "role": "PRINTSHOP_STAFF",
    "notificationPrefs": {
      "sms": { "orderUpdates": true, "approvalReminder": true },
      "email": { "orderUpdates": true, "pdfReady": true }
    }
  }
}
```

---

### `PATCH /users/me`

Profil güncelle.

**İstek:**
```json
{
  "name": "Yeni Ad",
  "notificationPrefs": {
    "sms": { "orderUpdates": false }
  }
}
```

**Yanıt `200`:**
```json
{ "data": { "id": "...", "name": "Yeni Ad", "updatedAt": "..." } }
```

---

## Sağlık

### `GET /health`

Sistem sağlık kontrolü. Auth gerektirmez.

**Yanıt `200`:**
```json
{
  "status": "ok",
  "timestamp": "2025-05-15T14:32:00.000Z",
  "services": {
    "database":  "ok",
    "redis":     "ok",
    "minio":     "ok",
    "ollama":    "ok"
  }
}
```

**Herhangi bir servis çevrimdışıysa `503`:**
```json
{
  "status": "degraded",
  "services": {
    "database": "ok",
    "redis":    "ok",
    "minio":    "ok",
    "ollama":   "unavailable"
  }
}
```

---

*DavetiyeAI — API Referansı v1.0*
