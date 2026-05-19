// NOTIFICATIONS.md §3 — E-posta şablonları + Nodemailer
import { env } from '../../config/env.js'
import { createTransport } from 'nodemailer'

function getTransport() {
  if (!env.SMTP_HOST) return null

  return createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 465,
    secure: (env.SMTP_PORT ?? 465) === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  })
}

export type EmailTemplate = 'order_created' | 'awaiting_approval' | 'order_completed' | 'order_cancelled' | 'pdf_ready'

interface EmailData {
  to: string
  subject: string
  html: string
}

function buildOrderCreatedEmail(vars: Record<string, string>): EmailData {
  return {
    to: vars.email!,
    subject: `Davetiye siparişiniz alındı — ${vars.siparisNo}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#fff;padding:32px;border-radius:12px;">
        <h1 style="color:#C87A09;font-size:24px;">DavetiyeAI</h1>
        <p>Merhaba <strong>${vars.ad}</strong>,</p>
        <p>Davetiye siparişiniz <strong>${vars.matbaaAdi}</strong> matbaasına iletildi.</p>
        <p><strong>Sipariş No:</strong> ${vars.siparisNo}</p>
        <p>Siparişinizin hazırlanmasını takip etmek için aşağıdaki butona tıklayın.</p>
        <a href="${vars.takipLink}" style="display:inline-block;padding:12px 24px;background:#C87A09;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
          Siparişimi Takip Et
        </a>
        <p style="margin-top:32px;color:#888;font-size:12px;">Bu e-posta DavetiyeAI tarafından gönderilmiştir.</p>
      </div>
    `,
  }
}

function buildAwaitingApprovalEmail(vars: Record<string, string>): EmailData {
  return {
    to: vars.email!,
    subject: 'Davetiye tasarımınız hazır — Onayınızı bekliyoruz',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#fff;padding:32px;border-radius:12px;">
        <h1 style="color:#C87A09;font-size:24px;">DavetiyeAI</h1>
        <p>Merhaba <strong>${vars.ad}</strong>,</p>
        <p>Davetiye tasarımınız hazırlandı! Baskıya geçebilmemiz için onayınıza ihtiyacımız var.</p>
        <a href="${vars.onayLink}" style="display:inline-block;padding:12px 24px;background:#C87A09;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
          Tasarımı İncele ve Onayla
        </a>
        <p style="color:#888;font-size:13px;margin-top:16px;">Bu link 48 saat geçerlidir.</p>
      </div>
    `,
  }
}

const EMAIL_BUILDERS: Record<EmailTemplate, (vars: Record<string, string>) => EmailData> = {
  order_created: buildOrderCreatedEmail,
  awaiting_approval: buildAwaitingApprovalEmail,
  order_completed: (vars) => ({
    to: vars.email!,
    subject: 'Davetiyeleriniz hazır!',
    html: `<p>Merhaba ${vars.ad}, davetiyeleriniz ${vars.matbaaAdi} adresinden teslim alınabilir.</p>`,
  }),
  order_cancelled: (vars) => ({
    to: vars.email!,
    subject: `Sipariş iptal edildi — ${vars.siparisNo}`,
    html: `<p>Merhaba ${vars.ad}, ${vars.siparisNo} nolu siparişiniz iptal edildi. Detaylar için matbaanızla iletişime geçin.</p>`,
  }),
  pdf_ready: (vars) => ({
    to: vars.email!,
    subject: 'PDF dosyanız hazır',
    html: `<p>Sipariş ${vars.siparisNo} için PDF hazır. <a href="${vars.pdfLink}">İndir</a></p>`,
  }),
}

export async function sendEmail(template: EmailTemplate, vars: Record<string, string>): Promise<void> {
  const emailData = EMAIL_BUILDERS[template](vars)
  const transport = getTransport()

  if (!transport) {
    console.log(`[Email Mock] To: ${emailData.to} | Subject: ${emailData.subject}`)
    return
  }

  await transport.sendMail({
    from: env.EMAIL_FROM ?? 'DavetiyeAI <noreply@davetiyeai.com>',
    to: emailData.to,
    subject: emailData.subject,
    html: emailData.html,
  })
}
