# Onboarding Akışları

Matbaacı ve müşteri için ilk kurulum ve kullanım deneyimi tasarımı.

---

## İçindekiler

1. [Matbaacı Onboardingi](#1-matbaacı-onboardingi)
2. [Müşteri Onboardingi](#2-müşteri-onboardingi)
3. [Boş Durum Yönetimi](#3-boş-durum-yönetimi)
4. [İlerleme Takibi](#4-i̇lerleme-takibi)

---

## 1. Matbaacı Onboardingi

### 1.1 Kayıt Akışı

Matbaacı kaydı 4 adımdan oluşur. Her adım tamamlanmadan sonraki açılmaz.

```
Adım 1: Hesap bilgileri
  → Ad soyad, e-posta, telefon, şifre
  → Telefon doğrulama (SMS kodu)

Adım 2: Matbaa bilgileri
  → Matbaa adı, adres, vergi no
  → Logo yükleme (opsiyonel, sonradan da eklenebilir)

Adım 3: Sistem kurulumu (otomatik)
  → Örnek şablonlar yükleniyor
  → Varsayılan bildirim ayarları yapılandırılıyor
  → Demo sipariş oluşturuluyor

Adım 4: Hazır!
  → Dashboard'a yönlendirme
  → "İlk siparişinizi oluşturun" CTA butonu
```

### 1.2 Matbaacı İlk Giriş Deneyimi

İlk girişte dashboard üzerinde adım adım rehber gösterilir. Rehber kapatılabilir ama "Tekrar Göster" seçeneği her zaman ayarlarda mevcut.

**Rehber adımları:**

1. **Siparişler** — "Buradan tüm siparişlerinizi yönetirsiniz"
2. **Şablonlar** — "Kendi şablonlarınızı buradan yükleyebilirsiniz"
3. **AI Metin** — "Yapay zeka ile davet metni oluşturmayı deneyin"
4. **Müşteri Ekle** — "Müşteriniz adına ilk siparişi şimdi oluşturun"

### 1.3 Matbaacı Kurulum Kontrol Listesi

Dashboard'da tamamlanana kadar gösterilir:

```markdown
Matbaa kurulumunuzu tamamlayın          3/5 tamamlandı

✅ Hesap oluşturuldu
✅ Telefon doğrulandı
✅ Matbaa bilgileri girildi
⬜ Logo yüklendi
⬜ İlk sipariş oluşturuldu
```

### 1.4 Demo Sipariş

Kayıt tamamlandığında sistem otomatik olarak "Demo Sipariş" oluşturur:

- Hayali isimler: Ahmet Yılmaz & Ayşe Kaya
- Hayali tarih ve mekan
- Hazır şablon ile doldurulmuş
- AI metin üretilmiş (laik, resmi ton)
- Tasarım editöründe açık bekliyor

Matbaacı bu demo siparişi üzerinde tüm özellikleri risksiz deneyebilir. Demo sipariş siparişler listesinde "Demo" rozeti ile ayrışır.

---

## 2. Müşteri Onboardingi

### 2.1 Müşteri Erişim Yolları

Müşteri sisteme üç farklı şekilde girebilir:

```
Yol A: Direkt kayıt
  → Matbaacı self-servis portal linkini paylaşır
  → Müşteri telefon ile kayıt olur, siparişini oluşturur

Yol B: Matbaacı davet linki
  → Matbaacı "Müşteri Davet Et" butonuna basar
  → Benzersiz link SMS ile müşteriye gönderilir
  → Müşteri linke tıklar, matbaa otomatik seçilir

Yol C: Matbaacı adına giriş (yüz yüze)
  → Müşteri sisteme girmez
  → Matbaacı tüm bilgileri girerek siparişi oluşturur
  → Müşteriye yalnızca onay linki gönderilir
```

### 2.2 Müşteri Sipariş Akışı (Self-Servis)

```
1. Telefon numarası gir → SMS kodu doğrula

2. Davetiye bilgilerini doldur
   → İsimler, aileler, tarih, saat, mekan, kişi sayısı

3. Şablon seç
   → Kategori filtreleme (Klasik / Modern / Romantik / Dini)
   → Önizleme kartları
   → Seçilen şablon vurgulanır

4. Metin oluştur (3 seçenek sunulur)
   → "Hazır metni kullan" — hızlı
   → "AI ile düzenle" — kişiselleştirme
   → "Sıfırdan oluştur" — tam özgürlük

5. Tasarımı incele & düzenle
   → Font ve renk seçimi
   → Fotoğraf yükleme (opsiyonel)
   → Gerçek zamanlı önizleme

6. Onayla
   → Dijital imza (onay butonu + checkbox)
   → Matbaacıya bildirim gönderilir

7. Takip
   → Sipariş durumu sayfası
   → SMS bildirimleri
```

### 2.3 Müşteri Deneyim İlkeleri

- Her adımda **geri** butonu mevcut, veri kaybı yok
- Form alanları otomatik kaydedilir (her 2 saniyede)
- Mobil öncelikli tasarım — tüm akış telefonda tamamlanabilir
- Türkçe hata mesajları — teknik jargon yok
- İlerleme çubuğu her adımda görünür
- Maksimum 6 adım — kullanıcı yorgunluğu önlenir

### 2.4 Müşteri İlk Sayfa (Sipariş Öncesi Boş Durum)

Müşteri henüz sipariş vermemişse dashboard şunu gösterir:

```
┌─────────────────────────────────────────┐
│                                         │
│   Düğününüz için davetiye oluşturalım   │
│                                         │
│   [Davetiye Tasarla →]                  │
│                                         │
│   Nasıl çalışır?                        │
│   ① Bilgileri girin                     │
│   ② Şablon seçin                        │
│   ③ AI ile metni kişiselleştirin        │
│   ④ Matbaanıza gönderin                 │
│                                         │
└─────────────────────────────────────────┘
```

---

## 3. Boş Durum Yönetimi

### 3.1 Matbaacı — Boş Durumlar

| Sayfa | Durum | Gösterilecek Mesaj | Aksiyon |
|---|---|---|---|
| Siparişler | Hiç sipariş yok | "Henüz sipariş yok. İlk siparişi oluşturun." | "Yeni Sipariş" butonu |
| Şablonlar | Kendi şablonu yok | "Kendi şablonlarınızı yükleyin, müşterilerinizle paylaşın." | "Şablon Yükle" butonu |
| Müşteriler | Müşteri kaydı yok | "Müşteri ekleyin veya self-servis link paylaşın." | "Müşteri Davet Et" butonu |
| Raporlar | Veri yok | "Sipariş tamamlandıkça raporlar burada görünecek." | — |

### 3.2 Müşteri — Boş Durumlar

| Sayfa | Durum | Gösterilecek Mesaj |
|---|---|---|
| Siparişlerim | Sipariş yok | "Davetiyenizi oluşturmak için matbaanızla iletişime geçin." |
| Sipariş detayı | PDF henüz hazır değil | "PDF'niz hazırlanıyor, hazır olduğunda size bildirim gönderilecek." |

### 3.3 Sistem Boş Durumları

| Durum | Mesaj | Teknik Aksiyon |
|---|---|---|
| Şablon galerisi boş | "Şablonlar yükleniyor..." | Seed script çalışmamış olabilir |
| AI servisi çevrimdışı | "Metin üreteci şu an kullanılamıyor. Kısa süre sonra tekrar deneyin." | Ollama health check |
| PDF kuyruğu dolmuş | "PDF'niz sıraya alındı, biraz daha zaman alabilir." | BullMQ queue depth monitoring |

---

## 4. İlerleme Takibi

### 4.1 Sipariş Durum Çizelgesi (Müşteriye Gösterilen)

```
● Sipariş oluşturuldu      ✅  15 Mayıs, 14:32
● Tasarım tamamlandı       ✅  15 Mayıs, 15:10
● Onayınız bekleniyor      ⏳  Şu an burada
○ Baskıya gönderildi       —
○ Teslim edildi            —
```

### 4.2 Matbaacı Sipariş Kart Durumları

Her sipariş kartında renk kodlu durum rozeti:

| Durum | Rozet Rengi | İkon |
|---|---|---|
| Taslak | Bej | Kalem |
| Onay bekliyor | Amber | Saat |
| Onaylandı | Yeşil | Onay işareti |
| Baskıda | Altın | Yazıcı |
| Tamamlandı | Koyu yeşil | Çember onay |
| İptal | Kırmızı-kahve | Çarpı |

---

*DavetiyeAI — Onboarding Akışları v1.0*
