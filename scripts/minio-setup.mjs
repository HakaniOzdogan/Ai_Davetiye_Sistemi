// AGENT_RUNBOOK.md §Adım 5 — MinIO bucket kurulumu
import { Client } from 'minio'

const ENDPOINT = process.env['MINIO_ENDPOINT'] ?? 'localhost'
const PORT = parseInt(process.env['MINIO_PORT'] ?? '9000')
const ACCESS_KEY = process.env['MINIO_ACCESS_KEY'] ?? 'minioadmin'
const SECRET_KEY = process.env['MINIO_SECRET_KEY'] ?? 'minioadmin'
const BUCKET = process.env['MINIO_BUCKET'] ?? 'davetiyeai'

const minio = new Client({
  endPoint: ENDPOINT,
  port: PORT,
  useSSL: false,
  accessKey: ACCESS_KEY,
  secretKey: SECRET_KEY,
})

async function setup() {
  const exists = await minio.bucketExists(BUCKET)
  if (exists) {
    console.log(`Bucket "${BUCKET}" zaten mevcut.`)
    return
  }

  await minio.makeBucket(BUCKET, 'us-east-1')
  console.log(`Bucket "${BUCKET}" oluşturuldu.`)

  // Templates klasörüne public okuma izni
  const policy = JSON.stringify({
    Version: '2012-10-17',
    Statement: [
      {
        Effect: 'Allow',
        Principal: { AWS: ['*'] },
        Action: ['s3:GetObject'],
        Resource: [`arn:aws:s3:::${BUCKET}/templates/*`],
      },
    ],
  })

  await minio.setBucketPolicy(BUCKET, policy)
  console.log('Bucket politikası ayarlandı (templates/* public).')
}

setup().catch((err) => {
  console.error('MinIO kurulum hatası:', err)
  process.exit(1)
})
