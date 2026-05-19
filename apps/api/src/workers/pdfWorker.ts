// PDF üretim worker — AGENT_RUNBOOK.md §5.3 Puppeteer hataları
import { Worker } from 'bullmq'
import { PrismaClient } from '@prisma/client'
import { Client as MinioClient } from 'minio'
import { env } from '../config/env.js'

const prisma = new PrismaClient()
const minio = new MinioClient({
  endPoint: env.MINIO_ENDPOINT,
  port: env.MINIO_PORT,
  useSSL: env.MINIO_USE_SSL,
  accessKey: env.MINIO_ACCESS_KEY,
  secretKey: env.MINIO_SECRET_KEY,
})

export const pdfWorker = new Worker(
  'pdf-generation',
  async (job) => {
    const { orderId, designId } = job.data as { orderId: string; designId: string }
    console.log(`[PDF Worker] İşleniyor: orderId=${orderId}`)

    const design = await prisma.design.findUnique({ where: { id: designId } })
    if (!design) throw new Error(`Design bulunamadı: ${designId}`)

    // Puppeteer ile PDF üret
    const { default: puppeteer } = await import('puppeteer')
    const browser = await puppeteer.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      headless: true,
    })

    try {
      const page = await browser.newPage()

      // A5 boyutu + 3mm bleed — AGENT_RUNBOOK.md §8.3
      await page.setViewport({ width: 595, height: 842 })

      // TODO: HTML renderer'dan tasarımı render et
      await page.setContent(`
        <html>
          <body style="margin:0;padding:0;">
            <div id="design-root" style="width:154mm;height:216mm;">
              <!-- layoutData buraya render edilecek -->
            </div>
          </body>
        </html>
      `)

      const pdfBuffer = await page.pdf({
        format: 'A5',
        printBackground: true,
        margin: { top: '3mm', right: '3mm', bottom: '3mm', left: '3mm' },
      })

      // MinIO'ya yükle
      const objectName = `pdfs/${orderId}/${designId}-v${design.version}.pdf`
      await minio.putObject(
        env.MINIO_BUCKET,
        objectName,
        Buffer.from(pdfBuffer),
        pdfBuffer.byteLength,
        { 'Content-Type': 'application/pdf' }
      )

      const pdfUrl = `http://${env.MINIO_ENDPOINT}:${env.MINIO_PORT}/${env.MINIO_BUCKET}/${objectName}`

      await prisma.design.update({
        where: { id: designId },
        data: { pdfUrl },
      })

      console.log(`[PDF Worker] Tamamlandı: ${pdfUrl}`)
    } finally {
      await browser.close()
    }
  },
  {
    connection: { url: env.REDIS_URL },
    concurrency: 2,
  }
)

pdfWorker.on('completed', (job) => {
  console.log(`[PDF Worker] Job ${job.id} tamamlandı`)
})

pdfWorker.on('failed', (job, err) => {
  console.error(`[PDF Worker] Job ${job?.id} başarısız:`, err)
})
