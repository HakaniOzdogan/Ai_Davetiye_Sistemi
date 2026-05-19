// AI_PROMPTS.md — Tüm modlar ve ton yönergeleri
import { getVerseById, DUAS } from './verses.js'

export type GenerationMode = 'HAZIR_SABLON' | 'KISISELLESTIME' | 'SIFIRDAN'
export type InvitationTone = 'resmi' | 'samimi' | 'siirsel' | 'geleneksel'
export type InvitationLanguage = 'Turkce' | 'Osmanlica' | 'Ingilizce'
export type ReligiousMode = 'laik' | 'dini'

export interface InvitationParams {
  mode: GenerationMode
  damat: string
  gelin: string
  damatAile: string
  gelinAile: string
  nikah: { tarih: string; saat: string; mekan: string }
  dugun: { tarih: string; saat: string; mekan: string }
  ton: InvitationTone
  dil: InvitationLanguage
  dini: ReligiousMode
  adet: number
  sablon?: string       // HAZIR_SABLON ve KISISELLESTIME için
  verseId?: string      // dini mod için
  duaType?: keyof typeof DUAS
}

const TON_YONERGELERI: Record<InvitationTone, string> = {
  resmi: 'Resmi, saygın ve kurumsal bir dil kullan. Mesafeli ama kibar ol.',
  samimi: 'Sıcak, samimi ve içten bir dil kullan. Sanki yakın bir arkadaşa yazıyor gibi.',
  siirsel: 'Şiirsel, romantik ve akıcı bir dil kullan. Metafor ve imgeler kullanabilirsin.',
  geleneksel: 'Geleneksel Türk davet geleneğine uygun, hürmetkar bir dil kullan.',
}

const DIL_YONERGELERI: Record<InvitationLanguage, string> = {
  Turkce: 'Modern Türkçe kullan.',
  Osmanlica: 'Osmanlıca Türkçesi kullan; eski dil unsurları ve Arapça/Farsça kökenli sözcükler ekle.',
  Ingilizce: 'İngilizce yaz.',
}

// AI_PROMPTS.md §9 — Ton'a göre temperature
export const TEMPERATURE_BY_TONE: Record<InvitationTone, number> = {
  resmi: 0.6,
  samimi: 0.8,
  siirsel: 0.9,
  geleneksel: 0.65,
}

export function buildSystemPrompt(params: InvitationParams): string {
  if (params.dini === 'dini') {
    return `Sen profesyonel bir düğün davetiyesi metin yazarısın.
İslami gelenek ve Türk kültürüne hakimsin; hem dini hem estetik açıdan dengeli metinler üretirsin.

TEMEL KURALLAR:
- Ayet meallerini tam ve doğru kullan; asla uydurma veya değiştirme.
- Ayet kaynağını her zaman belirt: (Sure adı, ayet no).
- Dini ifadeler metne organik biçimde dahil olsun; zoraki ekleme yapma.
- Kapanış duasını metnin sonuna ekle.
- Yalnızca davetiye metnini yaz, açıklama ekleme.`
  }

  return `Sen profesyonel bir düğün davetiyesi metin yazarısın.
Türkçe, Osmanlıca ve İngilizce dillerinde akıcı ve etkileyici metinler üretirsin.

TEMEL KURALLAR:
- Yalnızca istenen davetiye metnini yaz. Açıklama, yorum, markdown ekleme.
- Tarih, saat ve mekan bilgilerini hiçbir zaman değiştirme.
- Her alternatif arasına tam olarak "---" koy.
- Maksimum 120 kelime / alternatif (dini ton: 140 kelime).
- JSON veya numara ekleme.`
}

export function buildUserPrompt(params: InvitationParams): string {
  const tonYonergesi = TON_YONERGELERI[params.ton]
  const dilYonergesi = DIL_YONERGELERI[params.dil]
  const bilgiler = buildBilgilerBlock(params)

  if (params.mode === 'HAZIR_SABLON') {
    return buildHazirSablonPrompt(params, bilgiler)
  }

  if (params.mode === 'KISISELLESTIME') {
    return buildKisisellesTimePrompt(params, bilgiler, tonYonergesi, dilYonergesi)
  }

  // SIFIRDAN
  if (params.dini === 'dini') {
    return buildDiniPrompt(params, bilgiler, tonYonergesi, dilYonergesi)
  }

  return buildSifirdanPrompt(params, bilgiler, tonYonergesi, dilYonergesi)
}

function buildBilgilerBlock(p: InvitationParams): string {
  return `Damat        : ${p.damat}
Gelin        : ${p.gelin}
Damat ailesi : ${p.damatAile}
Gelin ailesi : ${p.gelinAile}
Nikah        : ${p.nikah.tarih}, ${p.nikah.saat} — ${p.nikah.mekan}
Düğün        : ${p.dugun.tarih}, ${p.dugun.saat} — ${p.dugun.mekan}`
}

function buildHazirSablonPrompt(p: InvitationParams, bilgiler: string): string {
  return `Aşağıdaki şablon metnindeki [damat], [gelin], [tarih], [saat], [mekan] gibi yer tutucuları verilen bilgilerle doldur.
Şablonun yapısını, tonunu ve cümle yapısını koru.
Yalnızca yer tutucuları değiştir, başka hiçbir şey yazma.

ŞABLON:
${p.sablon ?? ''}

BİLGİLER:
${bilgiler}`
}

function buildKisisellesTimePrompt(p: InvitationParams, bilgiler: string, ton: string, dil: string): string {
  return `Aşağıdaki şablonu baz al. Verilen ton ve dil kurallarına göre yeniden yaz.
Şablonun ana mesajını ve bilgilerini koru, dil ve tonu tamamen dönüştür.
${p.adet} farklı alternatif yaz.

ŞABLON:
${p.sablon ?? ''}

BİLGİLER:
${bilgiler}

TON: ${ton}
DİL: ${dil}
DİNİ TERCİH: Laik

ÇIKTI FORMATI:
[Alternatif 1]
<davetiye metni>
---
[Alternatif 2]
<davetiye metni>`
}

function buildSifirdanPrompt(p: InvitationParams, bilgiler: string, ton: string, dil: string): string {
  return `Aşağıdaki bilgileri kullanarak ${p.adet} adet özgün düğün davetiyesi metni yaz.

BİLGİLER:
${bilgiler}

TON VE DİL:
${ton}
${dil}

DİNİ TERCİH:
Laik davetiye metni yaz.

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
<davetiye metni>`
}

function buildDiniPrompt(p: InvitationParams, bilgiler: string, ton: string, dil: string): string {
  const verse = p.verseId ? getVerseById(p.verseId) : null
  const dua = DUAS[(p.duaType as keyof typeof DUAS) ?? 'klasik']

  if (verse) {
    return `Aşağıdaki bilgileri kullanarak ${p.adet} adet dini içerikli düğün davetiyesi metni yaz.

BİLGİLER:
${bilgiler}

KULLANILACAK AYET (meal):
"${verse.meal}"
Kaynak: ${verse.sure} ${verse.ayetNo}

KAPANIŞ DUASI: "${dua}"

TON VE DİL:
${ton}
${dil}

KISITLAR:
- Ayeti metnin başında veya uygun bir bölümünde kullan.
- Ayet kaynağını parantez içinde belirt: (${verse.sure}, ${verse.ayetNo})
- Kapanış duasını metnin sonuna ekle.
- Maksimum 140 kelime / alternatif.
- Her alternatif arasına "---" koy.
- Tarih, saat ve mekan bilgilerini aynen kullan.`
  }

  return `Aşağıdaki bilgileri kullanarak ${p.adet} adet dini ton içerikli düğün davetiyesi metni yaz. Ayet kullanma, dini bir dil ve kapanış duası yeterli.

BİLGİLER:
${bilgiler}

KAPANIŞ DUASI: "${dua}"
TON: ${ton}
DİL: ${dil}

KISITLAR:
- Maksimum 140 kelime / alternatif.
- Her alternatif arasına "---" koy.
- Tarih, saat ve mekan bilgilerini aynen kullan.`
}
