// NOTIFICATIONS.md §2 — SMS Şablonları ve Netgsm entegrasyonu
import { env } from '../../config/env.js'

export type SmsTemplate =
  | 'otp'
  | 'order_created_customer'
  | 'awaiting_approval'
  | 'printing_started'
  | 'order_completed'
  | 'order_cancelled_customer'
  | 'new_order_printshop'
  | 'customer_approved'
  | 'pdf_ready_printshop'

const TEMPLATES: Record<SmsTemplate, (vars: Record<string, string>) => string> = {
  otp: ({ kod }) =>
    `DavetiyeAI dogrulama kodunuz: ${kod}\nBu kodu kimseyle paylasmayiniz.`,

  order_created_customer: ({ ad, matbaaAdi, siparisNo, link }) =>
    `Merhaba ${ad}, davetiye siparisинiz ${matbaaAdi} matbaasina iletildi.\nSiparis No: ${siparisNo}\nTakip: ${link}`,

  awaiting_approval: ({ ad, onayLink }) =>
    `Merhaba ${ad}, davetiye tasariminiz hazir!\nOnaylamak icin: ${onayLink}\nLink 48 saat gecerlidir.`,

  printing_started: ({ ad, teslimTarihi, matbaaTelefon }) =>
    `Merhaba ${ad}, davetiyeniz baskiya gonderildi.\nTahmini teslim: ${teslimTarihi}\nSorulariniz icin: ${matbaaTelefon}`,

  order_completed: ({ ad, matbaaAdi, matbaaAdres }) =>
    `Merhaba ${ad}, davetiyeleriniz hazir!\n${matbaaAdi} - ${matbaaAdres}\nHayirli olsun!`,

  order_cancelled_customer: ({ ad, siparisNo, matbaaTelefon }) =>
    `Merhaba ${ad}, ${siparisNo} nolu siparisинiz iptal edildi.\nBilgi icin: ${matbaaTelefon}`,

  new_order_printshop: ({ musteriAdi, adet, panelLink }) =>
    `Yeni siparis! ${musteriAdi} - ${adet} adet davetiye.\nPanel: ${panelLink}`,

  customer_approved: ({ musteriAdi, siparisNo, panelLink }) =>
    `${musteriAdi} davetiyesini onayladi.\nBaskiya gecebilirsiniz. Siparis: ${siparisNo}\nPanel: ${panelLink}`,

  pdf_ready_printshop: ({ siparisNo, pdfLink }) =>
    `${siparisNo} nolu siparisin PDF'i hazir.\nIndir: ${pdfLink}`,
}

export function buildSmsText(template: SmsTemplate, vars: Record<string, string>): string {
  const text = TEMPLATES[template](vars)
  // 160 karakter sınırı — NOTIFICATIONS.md §2
  return text.slice(0, 160)
}

export async function sendSms(phone: string, text: string): Promise<void> {
  if (!env.SMS_API_KEY || !env.SMS_API_SECRET) {
    console.log(`[SMS Mock] To: ${phone} | Text: ${text}`)
    return
  }

  // Netgsm API entegrasyonu
  const body = new URLSearchParams({
    usercode: env.SMS_API_KEY,
    password: env.SMS_API_SECRET,
    gsmno: phone.replace('+', ''),
    message: text,
    msgheader: env.SMS_SENDER ?? 'DAVETIYEAI',
    dil: 'TR',
  })

  const res = await fetch('https://api.netgsm.com.tr/sms/send/get/', {
    method: 'POST',
    body: body.toString(),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    signal: AbortSignal.timeout(10_000),
  })

  const responseText = await res.text()
  if (!responseText.startsWith('00')) {
    throw new Error(`Netgsm hatası: ${responseText}`)
  }
}
