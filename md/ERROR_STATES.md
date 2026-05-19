# Hata Durumları ve Boş Ekranlar

Sistem genelindeki tüm hata, boş durum ve sistem uyarısı ekranlarının kataloğu.

---

## İçindekiler

1. [Tasarım İlkeleri](#1-tasarım-i̇lkeleri)
2. [Boş Durum Ekranları](#2-boş-durum-ekranları)
3. [Sistem Hataları](#3-sistem-hataları)
4. [Form Doğrulama Hataları](#4-form-doğrulama-hataları)
5. [AI Servisi Hataları](#5-ai-servisi-hataları)
6. [Ağ ve Bağlantı Hataları](#6-ağ-ve-bağlantı-hataları)
7. [HTTP Hata Sayfaları](#7-http-hata-sayfaları)
8. [Hata Kodu Referansı](#8-hata-kodu-referansı)

---

## 1. Tasarım İlkeleri

### Ne yapılır

- Kullanıcının ne olduğunu anlamasını sağla
- Net ve yapılabilir bir sonraki adım göster
- Sıcak ve insan dilinde yaz — teknik mesaj yok
- Mümkünse bir çözüm öner veya butonu göster

### Ne yapılmaz

- "Bir hata oluştu" deyip bırakma — ne hatası?
- Stack trace veya teknik kod gösterme
- Kullanıcıyı suçlama — hata mesajı suçlayıcı olmamalı
- Çok fazla seçenek sunma — tek bir net aksiyon yeterli

---

## 2. Boş Durum Ekranları

### 2.1 Matbaacı — Sipariş Listesi Boş

```
İkon      : Yazıcı ikonu (büyük, soluk)
Başlık    : Henüz sipariş yok
Açıklama  : Müşterileriniz self-servis portal üzerinden sipariş
             verebilir ya da siz onlar adına oluşturabilirsiniz.
Buton 1   : [Yeni Sipariş Oluştur]   → /orders/new
Buton 2   : [Self-Servis Linki Kopyala]  → clipboard
```

### 2.2 Matbaacı — Şablon Galerisi Boş (Kendi Şablonları)

```
İkon      : Galeri ikonu (büyük, soluk)
Başlık    : Henüz kendi şablonunuz yok
Açıklama  : Kendi şablonlarınızı yükleyerek müşterilerinize
             özel bir deneyim sunabilirsiniz.
Buton     : [Şablon Yükle]  → /templates/upload
```

### 2.3 Müşteri — Sipariş Listesi Boş

```
İkon      : Zarf ikonu (büyük, soluk)
Başlık    : Davetiyenizi oluşturalım
Açıklama  : Matbaanız size sipariş oluşturma linki
             göndermişse buradan takip edebilirsiniz.
Buton     : [Matbaanızla İletişime Geçin]  → telefon linkli
```

### 2.4 Şablon Galerisi — Arama Sonucu Boş

```
İkon      : Büyüteç ikonu
Başlık    : "{ARAMA_TERIMI}" için sonuç bulunamadı
Açıklama  : Farklı bir arama terimi deneyin ya da
             tüm şablonları görüntüleyin.
Buton     : [Tüm Şablonları Göster]  → filtreyi temizle
```

### 2.5 Bildirim Paneli Boş

```
İkon      : Zil ikonu
Başlık    : Bildirim yok
Açıklama  : Yeni siparişler ve güncellemeler burada görünür.
```

---

## 3. Sistem Hataları

### 3.1 Ollama Servisi Çevrimdışı

**Kullanıcıya gösterilen (AI metin üretici alanında):**
```
İkon      : Uyarı üçgeni (amber)
Başlık    : Metin üreteci şu an kullanılamıyor
Açıklama  : Yapay zeka servisi geçici olarak erişilemiyor.
             Hazır şablonları kullanabilir ya da kısa
             süre sonra tekrar deneyebilirsiniz.
Buton 1   : [Hazır Şablonları Kullan]
Buton 2   : [Tekrar Dene]
```

**Log kaydı (teknik):**
```json
{
  "level": "error",
  "code": "OLLAMA_UNAVAILABLE",
  "message": "Ollama health check failed",
  "url": "http://localhost:11434/api/tags",
  "timestamp": "..."
}
```

### 3.2 PDF Üretimi Başarısız

**Kullanıcıya gösterilen:**
```
İkon      : Dosya hata ikonu (kırmızı-kahve)
Başlık    : PDF oluşturulamadı
Açıklama  : PDF hazırlanırken bir sorun oluştu. Otomatik
             olarak tekrar deneniyor. Sorun devam ederse
             matbaanızla iletişime geçin.
Durum     : "3 dakika önce başarısız — tekrar deneniyor"
Buton     : [Şimdi Tekrar Dene]
```

### 3.3 MinIO / Dosya Deposu Hatası

**Kullanıcıya gösterilen (yükleme sırasında):**
```
İkon      : Bulut yükleme hatası
Başlık    : Dosya yüklenemedi
Açıklama  : Fotoğrafınız yüklenirken bir sorun oluştu.
             İnternet bağlantınızı kontrol edip tekrar deneyin.
Buton     : [Tekrar Dene]
```

### 3.4 Veritabanı Bağlantı Hatası

**Kullanıcıya gösterilen (sayfa yüklemesinde):**
```
İkon      : Sunucu hatası ikonu
Başlık    : Veriler yüklenemedi
Açıklama  : Sunucuya bağlanırken bir sorun oluştu.
             Sayfayı yenilemek sorunu çözebilir.
Buton     : [Sayfayı Yenile]
```

---

## 4. Form Doğrulama Hataları

### 4.1 Yazım Kuralları

- Alan altında, kırmızı-kahve renkte, küçük font ile gösterilir
- Hata mesajı alan odaktan çıkınca (onBlur) tetiklenir
- Başarılı doğrulama sonrası hata kaybolur

### 4.2 Ortak Alan Hataları

| Alan | Hata Durumu | Mesaj |
|---|---|---|
| İsim | Boş | "Ad soyad zorunludur" |
| İsim | Çok kısa (< 2 karakter) | "En az 2 karakter giriniz" |
| Telefon | Boş | "Telefon numarası zorunludur" |
| Telefon | Geçersiz format | "Geçerli bir Türkiye telefon numarası giriniz" |
| E-posta | Geçersiz format | "Geçerli bir e-posta adresi giriniz" |
| Şifre | Çok kısa (< 8 karakter) | "Şifre en az 8 karakter olmalıdır" |
| Şifre tekrar | Eşleşmiyor | "Şifreler eşleşmiyor" |
| Tarih | Geçmiş tarih | "Tarih bugünden ileri olmalıdır" |
| Adet | 0 veya negatif | "Adet en az 1 olmalıdır" |
| Adet | Çok yüksek (> 10.000) | "Lütfen matbaanızla iletişime geçin" |

### 4.3 Dosya Yükleme Hataları

| Hata | Mesaj |
|---|---|
| Desteklenmeyen format | "Yalnızca JPG, PNG veya WebP formatı desteklenir" |
| Dosya çok büyük (> 20MB) | "Dosya boyutu 20MB'ı aşamaz" |
| Yükleme başarısız | "Dosya yüklenemedi, tekrar deneyin" |
| Çözünürlük çok düşük | "Fotoğraf en az 800×600 piksel olmalıdır" |

---

## 5. AI Servisi Hataları

### 5.1 Model Bulunamadı

```
Başlık    : Model yüklü değil
Açıklama  : Yapay zeka modeli henüz yüklenmemiş.
Teknik    : OLLAMA_MODEL env değerini kontrol edin.
             Komut: ollama pull qwen2.5:14b
```

### 5.2 Yanıt Zaman Aşımı

```
Başlık    : Metin üretimi zaman aşımına uğradı
Açıklama  : Yapay zeka beklenenden uzun sürdü. Daha
             kısa bir metin almak için parametreleri
             azaltabilir ya da tekrar deneyebilirsiniz.
Buton 1   : [Tekrar Dene]
Buton 2   : [Hazır Şablon Kullan]
```

### 5.3 Boş veya Geçersiz Çıktı

```
Başlık    : Metin oluşturulamadı
Açıklama  : Yapay zeka bu sefer uygun bir metin üretemedi.
             Tekrar deneyebilir ya da farklı bir ton seçebilirsiniz.
Buton     : [Tekrar Dene]
```

### 5.4 Context Aşıldı

```
Başlık    : Bilgiler çok uzun
Açıklama  : Girilen bilgiler metin üretimi için çok uzun.
             Mekan veya aile isimlerini kısaltmayı deneyin.
```

---

## 6. Ağ ve Bağlantı Hataları

### 6.1 İnternet Bağlantısı Yok

```
Konum     : Sayfa üstü banner (sabit, tam genişlik)
Renk      : Amber arka plan
Mesaj     : "İnternet bağlantınız kesildi. Bağlantı yeniden
             kurulduğunda çalışmaya devam edecek."
```

### 6.2 Yavaş Bağlantı (Yükleme > 10sn)

```
Konum     : Yükleniyor spinner altı
Mesaj     : "Bağlantı yavaş görünüyor, lütfen bekleyin..."
```

### 6.3 Oturum Süresi Doldu

```
Modal başlık  : Oturumunuz sona erdi
Açıklama      : Güvenliğiniz için oturumunuz otomatik olarak
                kapatıldı. Yaptığınız değişiklikler kaydedildi.
Buton         : [Tekrar Giriş Yap]
```

---

## 7. HTTP Hata Sayfaları

### 7.1 404 — Sayfa Bulunamadı

```
Başlık    : Bu sayfa bulunamadı
Açıklama  : Aradığınız sayfa taşınmış, silinmiş veya
             hiç var olmamış olabilir.
Buton 1   : [Ana Sayfaya Dön]
Buton 2   : [Siparişlerime Git]
```

### 7.2 403 — Yetkisiz Erişim

```
Başlık    : Bu sayfaya erişim yetkiniz yok
Açıklama  : Bu sayfayı görüntülemek için gerekli yetkiye
             sahip değilsiniz.
Buton     : [Ana Sayfaya Dön]
```

### 7.3 500 — Sunucu Hatası

```
Başlık    : Bir şeyler ters gitti
Açıklama  : Sunucuda beklenmedik bir hata oluştu.
             Ekibimiz bilgilendirildi. Kısa süre sonra
             tekrar deneyin.
Buton     : [Sayfayı Yenile]
```

### 7.4 503 — Servis Kullanılamıyor (Bakım)

```
Başlık    : Bakım çalışması devam ediyor
Açıklama  : Sistemi iyileştirmek için kısa süreli bakım
             yapıyoruz. Çok yakında geri döneceğiz.
Durum     : "Tahmini süre: {TAHMINI_SURE}"
```

---

## 8. Hata Kodu Referansı

Tüm API hataları aşağıdaki kodlardan birini döner.

### Auth Hataları

| Kod | HTTP | Açıklama |
|---|---|---|
| `AUTH_INVALID_CREDENTIALS` | 401 | Yanlış telefon veya şifre |
| `AUTH_TOKEN_EXPIRED` | 401 | JWT süresi dolmuş |
| `AUTH_TOKEN_INVALID` | 401 | Geçersiz JWT |
| `AUTH_FORBIDDEN` | 403 | Yetki yok |
| `AUTH_OTP_INVALID` | 400 | Yanlış SMS kodu |
| `AUTH_OTP_EXPIRED` | 400 | SMS kodu süresi dolmuş |

### Sipariş Hataları

| Kod | HTTP | Açıklama |
|---|---|---|
| `ORDER_NOT_FOUND` | 404 | Sipariş bulunamadı |
| `ORDER_STATUS_INVALID` | 400 | Bu durumdan bu adıma geçilemez |
| `ORDER_ALREADY_APPROVED` | 400 | Sipariş zaten onaylanmış |
| `ORDER_CANCELLED` | 400 | İptal edilmiş siparişte işlem yapılamaz |

### AI Hataları

| Kod | HTTP | Açıklama |
|---|---|---|
| `OLLAMA_UNAVAILABLE` | 503 | Ollama servisi çevrimdışı |
| `OLLAMA_MODEL_NOT_FOUND` | 503 | Model yüklü değil |
| `OLLAMA_TIMEOUT` | 504 | 30 sn içinde yanıt gelmedi |
| `OLLAMA_EMPTY_RESPONSE` | 500 | Boş veya geçersiz çıktı |
| `PROMPT_TOO_LONG` | 400 | Prompt context sınırını aştı |

### Dosya Hataları

| Kod | HTTP | Açıklama |
|---|---|---|
| `FILE_TOO_LARGE` | 400 | 20MB sınırı aşıldı |
| `FILE_TYPE_INVALID` | 400 | Desteklenmeyen dosya tipi |
| `FILE_UPLOAD_FAILED` | 500 | MinIO yükleme hatası |
| `FILE_NOT_FOUND` | 404 | Dosya deposunda bulunamadı |

### PDF Hataları

| Kod | HTTP | Açıklama |
|---|---|---|
| `PDF_GENERATION_FAILED` | 500 | Puppeteer hatası |
| `PDF_QUEUE_FULL` | 503 | BullMQ kuyruğu dolu |
| `PDF_NOT_READY` | 202 | Henüz üretilmedi, kuyrukta |

---

*DavetiyeAI — Hata Durumları Kataloğu v1.0*
