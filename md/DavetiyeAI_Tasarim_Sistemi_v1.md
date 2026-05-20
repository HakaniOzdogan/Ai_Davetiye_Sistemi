# DavetiyeAI — Tasarım Sistemi

**Sıcak, Zarif, Davetkar**

---

| Alan | Bilgi |
|---|---|
| Hazırlayan | Tasarım Ekibi |
| Tarih | Mayıs 2025 |
| Versiyon | 1.0 |
| Durum | Aktif |

---

## İçindekiler

1. [Marka Kimliği](#1-marka-kimliği)
2. [Renk Paleti](#2-renk-paleti)
3. [Tipografi](#3-tipografi)
4. [Boşluk ve Izgara Sistemi](#4-boşluk-ve-ızgara-sistemi)
5. [Bileşenler](#5-bileşenler)
6. [İkonografi](#6-i̇konografi)
7. [Davetiye Şablon Tasarım Kuralları](#7-davetiye-şablon-tasarım-kuralları)
8. [Karanlık Mod](#8-karanlık-mod)
9. [Erişilebilirlik](#9-erişilebilirlik)
10. [Tasarım Dosyaları](#10-tasarım-dosyaları)

---

## 1. Marka Kimliği

### 1.1 Marka Ruhu

DavetiyeAI; sıcaklığı, zarafeti ve güveni bir arada taşır. Matbaacılara profesyonel bir araç, müşterilere ise duygusal bir deneyim sunar. Tasarım dili bu ikili kimliği yansıtır: **güçlü ama sıcak, modern ama gelenekle barışık**.

### 1.2 Marka Ses Tonu

- Samimi ve güven verici — soğuk kurumsal değil
- Zarif ve ölçülü — aşırı süslü değil
- Net ve anlaşılır — karmaşık değil
- Kutlama odaklı — bürokratik değil

### 1.3 Logo Kullanımı

```
Birincil logo   →  DavetiyeAI  (Cormorant Garamond, Semibold)
Kısa form       →  DAI
Simge           →  ❧  (hedera / fleuron — baskı geleneğine atıf)
```

Logo rengi:
- Açık zemin üzerinde → `#7C5C2E` (Kahve Altın)
- Koyu zemin üzerinde → `#F5E6C8` (Krem)
- Tek renk baskıda    → `#1A1208` (Koyu Kahve)

---

## 2. Renk Paleti

### 2.1 Ana Renkler

Palet, sıcak altın ve bej tonları üzerine kurulmuştur. Düğün kültürünün doğal renkleriyle — krem, fildişi, altın, toprağımsı kahve — örtüşür.

---

#### Altın Sarı — Birincil

Aksiyon butonları, vurgu öğeleri, aktif durumlar.

| Token | Hex | Kullanım |
|---|---|---|
| `gold-50` | `#FDFAF2` | Çok açık arka plan, hover |
| `gold-100` | `#F9F0D6` | Açık kart zemin |
| `gold-200` | `#F2DC9E` | Pasif rozet, etiket zemin |
| `gold-300` | `#E8C55A` | Dekoratif öğe, ayırıcı |
| `gold-400` | `#D4A017` | Birincil buton hover |
| `gold-500` | `#B8860B` | **Birincil buton** — ana aksiyon |
| `gold-600` | `#9A6F08` | Birincil buton pressed |
| `gold-700` | `#7C5C2E` | Başlık vurgusu, logo |
| `gold-800` | `#5C4020` | Koyu metin (altın zeminde) |
| `gold-900` | `#3A2710` | En koyu, nadiren kullanılır |

```css
--color-gold-50:  #FDFAF2;
--color-gold-100: #F9F0D6;
--color-gold-200: #F2DC9E;
--color-gold-300: #E8C55A;
--color-gold-400: #D4A017;
--color-gold-500: #B8860B;
--color-gold-600: #9A6F08;
--color-gold-700: #7C5C2E;
--color-gold-800: #5C4020;
--color-gold-900: #3A2710;
```

---

#### Bej — İkincil

Yüzey renkleri, kart zeminleri, sayfa arka planları.

| Token | Hex | Kullanım |
|---|---|---|
| `bej-50` | `#FEFCF8` | Sayfa arka planı |
| `bej-100` | `#FAF6EE` | Ana yüzey, kart zemini |
| `bej-200` | `#F3EBD8` | İkincil yüzey |
| `bej-300` | `#E8DAC0` | Kenarlık, ayırıcı çizgi |
| `bej-400` | `#D4C4A0` | Pasif durum |
| `bej-500` | `#B8A882` | İkincil metin |
| `bej-600` | `#9A8A65` | Yardımcı metin |
| `bej-700` | `#7A6A48` | Koyu yardımcı metin |

```css
--color-bej-50:  #FEFCF8;
--color-bej-100: #FAF6EE;
--color-bej-200: #F3EBD8;
--color-bej-300: #E8DAC0;
--color-bej-400: #D4C4A0;
--color-bej-500: #B8A882;
--color-bej-600: #9A8A65;
--color-bej-700: #7A6A48;
```

---

#### Krem — Vurgu

Davetiye önizleme alanı, özel kutular, şiirsel bloklar.

| Token | Hex | Kullanım |
|---|---|---|
| `krem-50` | `#FFFEF9` | En açık, neredeyse beyaz |
| `krem-100` | `#FFF8E8` | Davetiye kağıt rengi |
| `krem-200` | `#FFF0CC` | Vurgulu alan zemin |
| `krem-300` | `#FFE49A` | Aktif şablon çerçevesi |

```css
--color-krem-50:  #FFFEF9;
--color-krem-100: #FFF8E8;
--color-krem-200: #FFF0CC;
--color-krem-300: #FFE49A;
```

---

#### Kahve — Metin

Tüm metin renkleri kahve skalasından gelir; siyah kullanılmaz.

| Token | Hex | Kullanım |
|---|---|---|
| `kahve-900` | `#1A1208` | Birincil metin (başlıklar) |
| `kahve-700` | `#3D2C14` | Gövde metni |
| `kahve-500` | `#6B4E26` | İkincil metin |
| `kahve-300` | `#A07848` | Yardımcı metin, placeholder |
| `kahve-100` | `#D4B896` | Devre dışı metin |

```css
--color-kahve-900: #1A1208;
--color-kahve-700: #3D2C14;
--color-kahve-500: #6B4E26;
--color-kahve-300: #A07848;
--color-kahve-100: #D4B896;
```

---

### 2.2 Anlamsal Renkler

Sistem geri bildirimleri için minimum ayrışan renkler — paleti bozmayacak kadar ölçülü.

| Durum | Renk | Hex | Kullanım |
|---|---|---|---|
| Başarı | Zeytun yeşili | `#5A7A3A` | Sipariş tamamlandı |
| Başarı (açık) | — | `#EDF4E6` | Başarı mesaj zemini |
| Uyarı | Amber | `#C47A1A` | Onay bekliyor |
| Uyarı (açık) | — | `#FEF4E0` | Uyarı mesaj zemini |
| Hata | Toprak kırmızısı | `#8B3A2A` | Hata mesajı |
| Hata (açık) | — | `#F9EAE7` | Hata mesaj zemini |
| Bilgi | Sıcak mavi | `#2A5A7A` | Genel bilgi |
| Bilgi (açık) | — | `#E6F0F8` | Bilgi mesaj zemini |

---

### 2.3 Renk Kullanım Kuralları

- **Siyah (`#000000`) asla kullanılmaz.** En koyu renk `kahve-900` (`#1A1208`)'dır.
- **Beyaz (`#FFFFFF`) asla kullanılmaz.** En açık zemin `bej-50` (`#FEFCF8`)'dir.
- Altın tonları yalnızca aksiyon ve vurgu için — dekorasyon için aşırı kullanılmaz.
- Kontrast oranı WCAG AA standardını karşılamalı: metin için minimum 4.5:1.

---

## 3. Tipografi

### 3.1 Font Ailesi

İki font ailesi kullanılır: biri başlıklar için zarif bir serif, diğeri arayüz metinleri için sade bir sans-serif.

#### Cormorant Garamond — Başlık Fontu

```
Kaynak   : Google Fonts (OFL Lisansı)
Ağırlık  : 300 (Light), 400 (Regular), 500 (Medium), 600 (SemiBold)
Kullanım : H1, H2, logo, davetiye metni önizlemesi, şiirsel bloklar
```

```css
font-family: 'Cormorant Garamond', Georgia, serif;
```

#### Inter — Arayüz Fontu

```
Kaynak   : Google Fonts (OFL Lisansı)
Ağırlık  : 400 (Regular), 500 (Medium), 600 (SemiBold)
Kullanım : Gövde metni, buton, etiket, tablo, form
```

```css
font-family: 'Inter', system-ui, sans-serif;
```

---

### 3.2 Tip Skalası

| Token | Font | Boyut | Ağırlık | Satır Yüksekliği | Kullanım |
|---|---|---|---|---|---|
| `display` | Cormorant | 48px | 300 | 1.15 | Hero başlık |
| `h1` | Cormorant | 36px | 400 | 1.2 | Sayfa başlıkları |
| `h2` | Cormorant | 28px | 500 | 1.25 | Bölüm başlıkları |
| `h3` | Inter | 20px | 600 | 1.3 | Alt başlıklar |
| `h4` | Inter | 16px | 600 | 1.4 | Kart başlıkları |
| `body-lg` | Inter | 16px | 400 | 1.7 | Uzun metin |
| `body` | Inter | 14px | 400 | 1.6 | Genel metin |
| `body-sm` | Inter | 13px | 400 | 1.5 | Yardımcı metin |
| `caption` | Inter | 12px | 400 | 1.4 | Etiket, meta |
| `label` | Inter | 11px | 500 | 1.3 | Form etiketi |
| `invite` | Cormorant | 18–24px | 400 | 1.8 | Davetiye metni |

```css
:root {
  --font-display:  'Cormorant Garamond', Georgia, serif;
  --font-body:     'Inter', system-ui, sans-serif;

  --text-display:  clamp(36px, 5vw, 48px);
  --text-h1:       clamp(28px, 4vw, 36px);
  --text-h2:       clamp(22px, 3vw, 28px);
  --text-h3:       20px;
  --text-h4:       16px;
  --text-body-lg:  16px;
  --text-body:     14px;
  --text-body-sm:  13px;
  --text-caption:  12px;
  --text-label:    11px;
}
```

### 3.3 Tipografi Kuralları

- **H1 ve H2 her zaman Cormorant Garamond** — sayfa kimliğini taşır.
- **Buton metni her zaman Inter** — okunabilirlik önceliklidir.
- **Davetiye önizleme metni Cormorant Garamond, 400 ağırlık** — baskı hissini verir.
- Harf aralığı (`letter-spacing`) display ve H1'de `-0.02em`, diğerlerinde `normal`.
- Büyük harf (`text-transform: uppercase`) yalnızca küçük etiketlerde ve `letter-spacing: 0.08em` ile birlikte.

---

## 4. Boşluk ve Izgara Sistemi

### 4.1 Boşluk Skalası

8px tabanlı sistem.

| Token | Değer | Kullanım |
|---|---|---|
| `space-1` | 4px | İç öğe boşluğu (icon–metin arası) |
| `space-2` | 8px | Kompakt padding |
| `space-3` | 12px | Buton iç boşluğu |
| `space-4` | 16px | Kart padding, form alanı |
| `space-5` | 20px | Bileşen arası boşluk |
| `space-6` | 24px | Bölüm içi boşluk |
| `space-8` | 32px | Kart dış boşluğu |
| `space-10` | 40px | Bölüm başlık boşluğu |
| `space-12` | 48px | Büyük bölüm boşluğu |
| `space-16` | 64px | Sayfa bölümleri arası |
| `space-24` | 96px | Hero bölümü |

### 4.2 Izgara

```
Sütun sayısı  : 12 (masaüstü), 4 (mobil)
Max genişlik  : 1280px
Gutter        : 24px (masaüstü), 16px (mobil)
Kenar boşluğu : 48px (masaüstü), 20px (mobil)
```

### 4.3 Köşe Yarıçapı

| Token | Değer | Kullanım |
|---|---|---|
| `radius-sm` | 4px | Badge, etiket |
| `radius-md` | 8px | Buton, input, küçük kart |
| `radius-lg` | 12px | Kart, panel |
| `radius-xl` | 16px | Modal, büyük kart |
| `radius-2xl` | 24px | Hero kart, öne çıkan öğe |
| `radius-full` | 9999px | Yuvarlak buton, avatar |

---

## 5. Bileşenler

### 5.1 Butonlar

#### Birincil Buton

```
Zemin    : gold-500 (#B8860B)
Metin    : krem-50 (#FFFEF9)
Kenarlık : yok
Hover    : gold-400 (#D4A017)
Pressed  : gold-600 (#9A6F08)
Padding  : 10px 20px
Yarıçap  : radius-md (8px)
Font     : Inter, 14px, 500
```

#### İkincil Buton

```
Zemin    : şeffaf
Metin    : gold-700 (#7C5C2E)
Kenarlık : 1px solid gold-300 (#E8C55A)
Hover    : gold-100 zemin
Pressed  : gold-200 zemin
Padding  : 10px 20px
```

#### Hayalet Buton

```
Zemin    : şeffaf
Metin    : kahve-500 (#6B4E26)
Kenarlık : 1px solid bej-300 (#E8DAC0)
Hover    : bej-100 zemin
```

#### Buton Boyutları

| Boyut | Yükseklik | Padding | Font |
|---|---|---|---|
| sm | 32px | 6px 12px | 12px |
| md | 40px | 10px 20px | 14px |
| lg | 48px | 12px 24px | 16px |

---

### 5.2 Form Elemanları

#### Input

```
Zemin    : bej-50 (#FEFCF8)
Kenarlık : 1px solid bej-300 (#E8DAC0)
Fokus    : 1px solid gold-400 + gold-100 zemin
Hata     : 1px solid #8B3A2A
Yükseklik: 40px
Padding  : 10px 14px
Font     : Inter, 14px, 400
Yarıçap  : radius-md (8px)
```

#### Etiket

```
Font  : Inter, 11px, 500
Renk  : kahve-700 (#3D2C14)
Boşluk: 6px altında
```

#### Placeholder

```
Renk : kahve-300 (#A07848)
```

---

### 5.3 Kartlar

#### Standart Kart

```
Zemin    : bej-100 (#FAF6EE)
Kenarlık : 1px solid bej-300 (#E8DAC0)
Yarıçap  : radius-lg (12px)
Padding  : 20px 24px
Gölge    : yok
```

#### Vurgulu Kart (Seçili şablon, öne çıkan sipariş)

```
Zemin    : gold-100 (#F9F0D6)
Kenarlık : 2px solid gold-400 (#D4A017)
Yarıçap  : radius-lg (12px)
Padding  : 20px 24px
```

#### Davetiye Önizleme Kartı

```
Zemin    : krem-100 (#FFF8E8)
Kenarlık : 1px solid krem-300 (#FFE49A)
Yarıçap  : radius-xl (16px)
Padding  : 32px
Gölge    : 0 2px 12px rgba(180, 140, 60, 0.10)
```

---

### 5.4 Rozetler (Badge)

| Tip | Zemin | Metin | Kenarlık |
|---|---|---|---|
| Varsayılan | bej-200 | kahve-700 | bej-300 |
| Altın | gold-100 | gold-700 | gold-300 |
| Başarı | `#EDF4E6` | `#3A5C28` | `#A8C88A` |
| Uyarı | `#FEF4E0` | `#8A5010` | `#E8C070` |
| Hata | `#F9EAE7` | `#6A2818` | `#D4907A` |

```
Yarıçap : radius-full
Padding : 3px 10px
Font    : Inter, 11px, 500
```

---

### 5.5 Sipariş Durum Göstergesi

| Durum | Renk | Hex | İkon |
|---|---|---|---|
| Taslak | Bej | `#B8A882` | `pencil` |
| Onay bekliyor | Amber | `#C47A1A` | `clock` |
| Onaylandı | Zeytun | `#5A7A3A` | `check` |
| Baskıda | Altın | `#B8860B` | `printer` |
| Tamamlandı | Koyu zeytun | `#3A5C28` | `check-circle` |
| İptal | Toprak kırmızı | `#8B3A2A` | `x` |

---

### 5.6 Bildirim / Toast

```
Yarıçap : radius-lg (12px)
Padding : 14px 18px
Font    : Inter, 13px
Konum   : Sağ alt köşe, 24px kenar boşluğu
Animasyon: Sağdan kaymak (200ms ease-out)
Süre    : 4 saniye (hata: kullanıcı kapatana kadar)
```

---

## 6. İkonografi

### 6.1 İkon Kütüphanesi

**Lucide Icons** kullanılır (MIT Lisansı).

```bash
npm install lucide-react
```

### 6.2 İkon Boyutları

| Bağlam | Boyut |
|---|---|
| Buton içi | 16px |
| Form öğesi | 16px |
| Navigasyon | 20px |
| Kart başlık | 20px |
| Durum göstergesi | 16px |
| Boş durum illüstrasyonu | 48px |

### 6.3 Sık Kullanılan İkonlar

| İkon | Lucide Adı | Kullanım |
|---|---|---|
| Davetiye | `mail` | Davetiye listesi |
| Baskı | `printer` | PDF export |
| Yapay zeka | `sparkles` | AI metin üreteci |
| Şablon | `layout-template` | Şablon galerisi |
| Düzenle | `pencil` | Editör |
| Onay | `check-circle` | Tamamlanmış sipariş |
| Bekliyor | `clock` | Onay bekliyor |
| Kullanıcı | `user` | Profil |
| Matbaa | `building-2` | Matbaacı paneli |
| Ayet | `book-open` | Dini ton seçici |

---

## 7. Davetiye Şablon Tasarım Kuralları

### 7.1 Kağıt Boyutları

| Format | Boyut | Yaygın Kullanım |
|---|---|---|
| Standart | 148 × 210mm (A5) | Genel davetiye |
| Kare | 148 × 148mm | Modern stil |
| Uzun | 99 × 210mm (DL) | Zarf uyumlu |
| Büyük | 210 × 297mm (A4) | Lüks davetiye |

### 7.2 Baskı Güvenlik Alanları

```
Bleed (taşma payı)  : Her kenardan 3mm
Safe zone (güvenli) : Bleed içinden 3mm
Baskı alanı         : Trim boyutundan 6mm iç
```

### 7.3 Şablon Kategorileri ve Renk Yönelimleri

| Kategori | Renk Yönelimi | Ton |
|---|---|---|
| Klasik | Krem + Altın + Kahve | Geleneksel, sıcak |
| Modern | Bej + Gri + Altın vurgu | Minimal, zarif |
| Romantik | Krem + Pembe-bej + Altın | Feminen, şiirsel |
| Geleneksel | Koyu kahve + Altın + Krem | Ağır, gösterişli |
| Dini | Krem + Yeşil-zeytin + Altın | Sakin, manevi |

### 7.4 Şablon Font Listesi

Editörde sunulacak fontlar — tamamı Google Fonts:

| Font | Stil | Kullanım |
|---|---|---|
| Cormorant Garamond | Serif | Klasik, geleneksel |
| Playfair Display | Serif | Zarif, romantik |
| EB Garamond | Serif | Dini, klasik |
| Libre Baskerville | Serif | Resmi, ağır |
| Lora | Serif | Modern-klasik |
| Dancing Script | El yazısı | Romantik, samimi |
| Great Vibes | El yazısı | Şiirsel, feminen |
| Noto Serif | Serif | Osmanlıca uyumlu |
| Inter | Sans-serif | Modern, minimal |
| Raleway | Sans-serif | Çağdaş, zarif |

### 7.5 Şablon Tasarım Yapısı

Davetiye şablonları dört bölgeye ayrılır:

```
┌────────────────────────────────────┐
│  ÜST BÖLGE (Ayet / Dekorasyon)    │  ~%15
├────────────────────────────────────┤
│  ANA BÖLGE (İsimler + Tarih)      │  ~%55
│  Damat & Gelin İsimleri           │
│  Tarih, Saat, Mekan               │
├────────────────────────────────────┤
│  ALT BÖLGE (Davet Mesajı + Dua)   │  ~%20
├────────────────────────────────────┤
│  TABAN (Aile İsimleri + Logo)     │  ~%10
└────────────────────────────────────┘
```

---

## 8. Karanlık Mod

### 8.1 Renk Eşleştirmeleri

| Açık Mod | Karanlık Mod |
|---|---|
| bej-50 (sayfa zemini) | `#1A1208` (koyu kahve) |
| bej-100 (kart zemini) | `#251A0E` |
| bej-200 (ikincil yüzey) | `#2E2010` |
| bej-300 (kenarlık) | `#3D2C14` |
| gold-500 (birincil buton) | `#D4A017` (bir ton açık) |
| kahve-900 (birincil metin) | `#F9F0D6` (krem) |
| kahve-700 (gövde metin) | `#E8DAC0` |
| kahve-500 (ikincil metin) | `#C4A878` |

### 8.2 Uygulama

```css
:root {
  --bg-page:     #FEFCF8;
  --bg-surface:  #FAF6EE;
  --bg-elevated: #F3EBD8;
  --border:      #E8DAC0;
  --text-primary: #1A1208;
  --text-body:    #3D2C14;
  --text-muted:   #6B4E26;
}

[data-theme="dark"] {
  --bg-page:     #1A1208;
  --bg-surface:  #251A0E;
  --bg-elevated: #2E2010;
  --border:      #3D2C14;
  --text-primary: #F9F0D6;
  --text-body:    #E8DAC0;
  --text-muted:   #C4A878;
}
```

---

## 9. Erişilebilirlik

### 9.1 Kontrast Oranları

| Kombinasyon | Oran | WCAG |
|---|---|---|
| kahve-900 / bej-50 | 16.8:1 | AAA |
| kahve-700 / bej-100 | 10.2:1 | AAA |
| krem-50 / gold-500 | 5.1:1 | AA |
| krem-50 / gold-600 | 7.2:1 | AAA |
| kahve-300 / bej-50 | 3.8:1 | AA (büyük metin) |

> Küçük metin (18px altı) için minimum 4.5:1, büyük metin için minimum 3:1 kontrast oranı zorunludur.

### 9.2 Odak Göstergesi

```css
:focus-visible {
  outline: 2px solid #D4A017;   /* gold-400 */
  outline-offset: 2px;
  border-radius: 4px;
}
```

### 9.3 Hareket

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 10. Tasarım Dosyaları

### 10.1 Figma Yapısı

```
DavetiyeAI Design System
├── 🎨 Foundations
│   ├── Colors
│   ├── Typography
│   ├── Spacing
│   └── Icons
├── 🧩 Components
│   ├── Buttons
│   ├── Forms
│   ├── Cards
│   ├── Badges
│   └── Notifications
├── 📄 Templates
│   ├── Klasik
│   ├── Modern
│   ├── Romantik
│   ├── Geleneksel
│   └── Dini
└── 📱 Pages
    ├── Müşteri — Sipariş akışı
    ├── Müşteri — Editör
    ├── Matbaacı — Dashboard
    └── Matbaacı — Editör
```

### 10.2 CSS Değişkenleri — Tam Liste

```css
:root {
  /* Altın */
  --gold-50:  #FDFAF2; --gold-100: #F9F0D6; --gold-200: #F2DC9E;
  --gold-300: #E8C55A; --gold-400: #D4A017; --gold-500: #B8860B;
  --gold-600: #9A6F08; --gold-700: #7C5C2E; --gold-800: #5C4020;
  --gold-900: #3A2710;

  /* Bej */
  --bej-50:  #FEFCF8; --bej-100: #FAF6EE; --bej-200: #F3EBD8;
  --bej-300: #E8DAC0; --bej-400: #D4C4A0; --bej-500: #B8A882;
  --bej-600: #9A8A65; --bej-700: #7A6A48;

  /* Krem */
  --krem-50: #FFFEF9; --krem-100: #FFF8E8;
  --krem-200: #FFF0CC; --krem-300: #FFE49A;

  /* Kahve (Metin) */
  --kahve-900: #1A1208; --kahve-700: #3D2C14;
  --kahve-500: #6B4E26; --kahve-300: #A07848; --kahve-100: #D4B896;

  /* Anlamsal */
  --color-success:      #5A7A3A; --color-success-light: #EDF4E6;
  --color-warning:      #C47A1A; --color-warning-light: #FEF4E0;
  --color-error:        #8B3A2A; --color-error-light:   #F9EAE7;
  --color-info:         #2A5A7A; --color-info-light:    #E6F0F8;

  /* Tipografi */
  --font-display: 'Cormorant Garamond', Georgia, serif;
  --font-body:    'Inter', system-ui, sans-serif;

  /* Köşe Yarıçapı */
  --radius-sm: 4px; --radius-md: 8px; --radius-lg: 12px;
  --radius-xl: 16px; --radius-2xl: 24px; --radius-full: 9999px;

  /* Anlamsal Takma Adlar */
  --bg-page:      var(--bej-50);
  --bg-surface:   var(--bej-100);
  --bg-elevated:  var(--bej-200);
  --border-light: var(--bej-300);
  --border-main:  var(--bej-400);
  --text-primary: var(--kahve-900);
  --text-body:    var(--kahve-700);
  --text-muted:   var(--kahve-500);
  --text-hint:    var(--kahve-300);
  --accent:       var(--gold-500);
  --accent-hover: var(--gold-400);
}
```

---

*DavetiyeAI — Tasarım Sistemi v1.0 — Mayıs 2025*
