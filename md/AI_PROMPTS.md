# AI Prompt Şablonları

Tüm sistem ve kullanıcı prompt şablonları, parametreler ve örnek çıktılar.

---

## İçindekiler

1. [Genel Sistem Promptu](#1-genel-sistem-promptu)
2. [Mod 1 — Hazır Şablon](#2-mod-1--hazır-şablon)
3. [Mod 2 — Kişiselleştirme](#3-mod-2--kişiselleştirme)
4. [Mod 3 — Sıfırdan Üretim](#4-mod-3--sıfırdan-üretim)
5. [Dini Ton Promptları](#5-dini-ton-promptları)
6. [Ton Yönergeleri](#6-ton-yönergeleri)
7. [Ayet Kütüphanesi](#7-ayet-kütüphanesi)
8. [Örnek Çıktılar](#8-örnek-çıktılar)
9. [Ollama Parametreleri](#9-ollama-parametreleri)
10. [Fine-tuning Notları](#10-fine-tuning-notları)

---

## 1. Genel Sistem Promptu

Tüm modlarda kullanılan temel sistem promptu.

```
Sen profesyonel bir düğün davetiyesi metin yazarısın.
Türkçe, Osmanlıca ve İngilizce dillerinde akıcı ve etkileyici metinler üretirsin.

TEMEL KURALLAR:
- Yalnızca istenen davetiye metnini yaz. Açıklama, yorum, markdown ekleme.
- Tarih, saat ve mekan bilgilerini hiçbir zaman değiştirme.
- Her alternatif arasına tam olarak "---" koy.
- Maksimum 120 kelime / alternatif (dini ton: 140 kelime).
- JSON veya numara ekleme.
```

---

## 2. Mod 1 — Hazır Şablon

Şablondaki yer tutucuları gerçek bilgilerle doldurur. Şablon yapısı korunur.

### Kullanıcı Promptu

```
Aşağıdaki şablon metnindeki [damat], [gelin], [tarih], [saat], [mekan]
gibi yer tutucuları verilen bilgilerle doldur.
Şablonun yapısını, tonunu ve cümle yapısını koru.
Yalnızca yer tutucuları değiştir, başka hiçbir şey yazma.

ŞABLON:
{sablon}

BİLGİLER:
Damat        : {damat}
Gelin        : {gelin}
Damat ailesi : {damatAile}
Gelin ailesi : {gelinAile}
Nikah        : {nikah.tarih}, {nikah.saat} — {nikah.mekan}
Düğün        : {dugun.tarih}, {dugun.saat} — {dugun.mekan}
```

---

## 3. Mod 2 — Kişiselleştirme

Hazır şablonu kullanıcının ton ve dil tercihine göre yeniden yazar.

### Kullanıcı Promptu

```
Aşağıdaki şablonu baz al. Verilen ton ve dil kurallarına göre yeniden yaz.
Şablonun ana mesajını ve bilgilerini koru, dil ve tonu tamamen dönüştür.
{adet} farklı alternatif yaz.

ŞABLON:
{sablon}

BİLGİLER:
Damat        : {damat}
Gelin        : {gelin}
Damat ailesi : {damatAile}
Gelin ailesi : {gelinAile}
Nikah        : {nikah.tarih}, {nikah.saat} — {nikah.mekan}
Düğün        : {dugun.tarih}, {dugun.saat} — {dugun.mekan}

TON: {tonYonergesi}
DİL: {dilYonergesi}
DİNİ TERCİH: {diniYonergesi}

ÇIKTI FORMATI:
[Alternatif 1]
<davetiye metni>
---
[Alternatif 2]
<davetiye metni>
```

---

## 4. Mod 3 — Sıfırdan Üretim

Tüm parametrelerden tamamen özgün metin üretir.

### Kullanıcı Promptu

```
Aşağıdaki bilgileri kullanarak {adet} adet özgün düğün davetiyesi metni yaz.

BİLGİLER:
Damat        : {damat}
Gelin        : {gelin}
Damat ailesi : {damatAile}
Gelin ailesi : {gelinAile}
Nikah        : {nikah.tarih}, {nikah.saat} — {nikah.mekan}
Düğün        : {dugun.tarih}, {dugun.saat} — {dugun.mekan}

TON VE DİL:
{tonYonergesi}
{dilYonergesi}

DİNİ TERCİH:
{diniYonergesi}

KISITLAR:
- Tarih, saat ve mekan bilgilerini aynen kullan, değiştirme.
- Maksimum 120 kelime / alternatif.
- Her alternatif arasına "---" koy.
- Açıklama veya yorum ekleme.

ÇIKTI FORMATI:
[Alternatif 1]
<davetiye metni>
---
[Alternatif 2]
<davetiye metni>
```

---

## 5. Dini Ton Promptları

### Sistem Promptu (Dini)

```
Sen profesyonel bir düğün davetiyesi metin yazarısın.
İslami gelenek ve Türk kültürüne hakimsin; hem dini hem estetik açıdan
dengeli metinler üretirsin.

TEMEL KURALLAR:
- Ayet meallerini tam ve doğru kullan; asla uydurma veya değiştirme.
- Ayet kaynağını her zaman belirt: (Sure adı, ayet no).
- Dini ifadeler metne organik biçimde dahil olsun; zoraki ekleme yapma.
- Kapanış duasını metnin sonuna ekle.
- Yalnızca davetiye metnini yaz, açıklama ekleme.
```

### Kullanıcı Promptu (Dini — Ayetli)

```
Aşağıdaki bilgileri kullanarak {adet} adet dini içerikli düğün davetiyesi metni yaz.

BİLGİLER:
Damat        : {damat}
Gelin        : {gelin}
Damat ailesi : {damatAile}
Gelin ailesi : {gelinAile}
Nikah        : {nikah.tarih}, {nikah.saat} — {nikah.mekan}
Düğün        : {dugun.tarih}, {dugun.saat} — {dugun.mekan}

KULLANILACAK AYET (meal):
"{ayetMeal}"
Kaynak: {ayetSure} {ayetNo}

KAPANIŞ DUASI: "{dua}"

TON VE DİL:
{tonYonergesi}
{dilYonergesi}

KISITLAR:
- Ayeti metnin başında veya uygun bir bölümünde kullan.
- Ayet kaynağını parantez içinde belirt: ({ayetSure}, {ayetNo})
- Kapanış duasını metnin sonuna ekle.
- Maksimum 140 kelime / alternatif.
- Her alternatif arasına "---" koy.
- Tarih, saat ve mekan bilgilerini aynen kullan.
```

### Kullanıcı Promptu (Dini — Ayetsiz)

```
Aşağıdaki bilgileri kullanarak {adet} adet dini ton içerikli düğün
davetiyesi metni yaz. Ayet kullanma, dini bir dil ve kapanış duası yeterli.

BİLGİLER:
...aynı bilgiler...

KAPANIŞ DUASI: "{dua}"
TON: {tonYonergesi}
DİL: {dilYonergesi}
```

---

## 6. Ton Yönergeleri

Her ton için prompt'a eklenen yönerge metni.

| Ton | Yönerge |
|---|---|
| `resmi` | Resmi, saygın ve kurumsal bir dil kullan. Mesafeli ama kibar ol. |
| `samimi` | Sıcak, samimi ve içten bir dil kullan. Sanki yakın bir arkadaşa yazıyor gibi. |
| `siirsek` | Şiirsel, romantik ve akıcı bir dil kullan. Metafor ve imgeler kullanabilirsin. |
| `geleneksel` | Geleneksel Türk davet geleneğine uygun, hürmetkar bir dil kullan. |

---

## 7. Ayet Kütüphanesi

| ID | Sure | Ayet No | Meal | Uygun Tonlar |
|---|---|---|---|---|
| `rum-30-21` | Rum Suresi | 30:21 | "…aranıza sevgi ve merhamet koymuştur." | resmi, geleneksel, samimi |
| `nisa-4-1` | Nisa Suresi | 4:1 | "…sizi bir tek nefisten yaratan Rabbinizden korkun." | resmi, geleneksel |
| `furkan-25-74` | Furkan Suresi | 25:74 | "Rabbimiz, bize eşlerimizden ve çocuklarımızdan göz aydınlığı ver." | samimi, geleneksel, şiirsel |
| `hicr-15-47` | Hicr Suresi | 15:47 | "Gönüllerindeki kini söküp attık; kardeşler olarak karşılıklı otururlar." | şiirsel, samimi |
| `bakara-2-187` | Bakara Suresi | 2:187 | "Eşleriniz sizin için bir elbise, siz de onlar için bir elbisesiniz." | şiirsel, samimi |
| `tevbe-9-71` | Tevbe Suresi | 9:71 | "Mümin erkekler ve mümin kadınlar birbirinin velisidir." | resmi, geleneksel |

### Dua Şablonları

```
klasik        : "Allah bu birlikteliği hayırlı ve mübarek kılsın."
genisletilmis : "Cenab-ı Hak bu mübarek birlikteliği hayırlı, ömürleri uzun
                 ve huzurlu eylesin. Dualarınızla şereflendirmenizi bekleriz."
salihat       : "Allah'ım bu birlikteliği salih nesiller ile mübarek kıl."
```

---

## 8. Örnek Çıktılar

### Laik — Resmi

```
Sayın misafirlerimiz,

Mehmet ve Fatma Yılmaz'ın oğlu Ahmet Yılmaz ile
Ali ve Zeynep Kaya'nın kızı Ayşe Kaya'nın evlilik akdi,
15 Haziran 2025 Pazar günü saat 14:00'te
Belediye Nikah Salonu'nda kıyılacaktır.

Düğün yemeğimiz aynı gün saat 19:00'da
Grand Hotel Antalya'da gerçekleşecektir.

Teşrif buyurmanızı saygıyla rica ederiz.
```

---

### Laik — Şiirsel

```
İki ses, bir nefes olacak…

Ahmet ile Ayşe, iki ailenin sevgiyle büyüttüğü
iki gönlü birleştiriyor.

Nikah: 15 Haziran 2025, 14:00
Belediye Nikah Salonu

Düğün: 19:00
Grand Hotel Antalya

Sevginizle bu mutlu günümüze renk katmanızı bekliyoruz.
```

---

### Dini — Ayetli — Samimi

```
"Eşleriniz sizin için bir elbise, siz de onlar için
bir elbisesiniz." (Bakara, 2/187)

Canım misafirlerimiz,

Ahmet ile Ayşe'nin mutlu gününde yanlarında olmak
istiyoruz. Mehmet-Fatma Yılmaz ve Ali-Zeynep Kaya
ailelerinin dualarıyla bu güzel yolculuk başlıyor.

Nikah: 15 Haziran 2025, 14:00 — Belediye Nikah Salonu
Düğün: 19:00 — Grand Hotel Antalya

Gelmenizi çok isteriz!

Allah bu birlikteliği hayırlı ve mübarek kılsın.
```

---

### Osmanlıca — Geleneksel

```
Bismillahirrahmanirrahim

Mahdum-u âlileri Ahmet Yılmaz Bey ile
hanımefendi Ayşe Kaya'nın akd-i nikâhları,

on beş Haziran iki bin yirmi beş Pazar günü,
saat on dörtte Belediye Nikâh Salonu'nda,

velîme cemiyetleri ise aynı gün saat on dokuzda
Grand Hotel Antalya'da icra kılınacaktır.

Teşriflerinizi muhabbetle arz ederiz.

Yılmaz ve Kaya Aileleri
```

---

## 9. Ollama Parametreleri

```json
{
  "model": "qwen2.5:14b",
  "stream": true,
  "options": {
    "temperature": 0.8,
    "top_p": 0.9,
    "repeat_penalty": 1.1,
    "num_predict": 400,
    "seed": -1
  }
}
```

| Parametre | Değer | Açıklama |
|---|---|---|
| `temperature` | 0.8 | Yaratıcılık dengesi — düşük: tekdüze, yüksek: rastgele |
| `top_p` | 0.9 | Olasılık eşiği |
| `repeat_penalty` | 1.1 | Tekrar eden ifadeleri önler |
| `num_predict` | 400 | Maksimum token (3 alternatif için yeterli) |
| `seed` | -1 | Rastgele — her çalışmada farklı sonuç |

### Ton'a Göre Temperature Ayarı

| Ton | Temperature |
|---|---|
| `resmi` | 0.6 — az yaratıcı, tutarlı |
| `samimi` | 0.8 — dengeli |
| `siirsek` | 0.9 — yaratıcı |
| `geleneksel` | 0.65 — formüle bağlı |

---

## 10. Fine-tuning Notları

### Veri Kalitesi

Her üretimde şu metrikler toplanır:

- `generated_text` — ham model çıktısı
- `final_text` — kullanıcının onayladığı son hal
- `edit_ratio` — Levenshtein benzerlik oranı (0.0 = hiç değiştirilmedi)
- `quality_score` — matbaacı puanı (1–5)

### Fine-tuning için JSONL Format

```jsonl
{"messages":[{"role":"system","content":"...sistem promptu..."},{"role":"user","content":"...kullanıcı promptu..."},{"role":"assistant","content":"...final_text..."}]}
```

### Eğitim Hazırlık Kriterleri

- Minimum 200 kaliteli örnek
- `edit_ratio < 0.15` (kullanıcı %15'ten az değiştirdi)
- `quality_score >= 4` (varsa 4+ yıldız)

```bash
# Rapor
node scripts/exportTrainingData.js --report

# Export
node scripts/exportTrainingData.js \
  --max-edit 0.10 \
  --min-score 4 \
  --out ./training/davetiye_v1.jsonl
```

---

*DavetiyeAI — AI Prompt Şablonları v1.0*
