import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient({
  datasources: { db: { url: process.env['DATABASE_URL'] } },
})

export async function truncateAll(): Promise<void> {
  // snake_case tablo isimleri (prisma @@map ile tanımlı)
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      ai_texts,
      designs,
      orders,
      otp_codes,
      refresh_tokens,
      templates,
      users,
      print_shops
    RESTART IDENTITY CASCADE
  `)
}

export async function disconnectDb(): Promise<void> {
  await prisma.$disconnect()
}
