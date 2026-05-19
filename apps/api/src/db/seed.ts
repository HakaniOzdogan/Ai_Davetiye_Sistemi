// Başlangıç verileri — README.md §pnpm db:seed
import { PrismaClient } from '../db/generated/index.js'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Demo matbaa
  const shop = await prisma.printShop.upsert({
    where: { selfServiceSlug: 'demo-matbaa' },
    update: {},
    create: {
      name: 'Demo Matbaa',
      address: 'Antalya, Türkiye',
      phone: '+902421234567',
      selfServiceSlug: 'demo-matbaa',
      active: true,
    },
  })

  // Demo matbaacı
  const passwordHash = await bcrypt.hash('demo1234', 12)
  await prisma.user.upsert({
    where: { phone: '+905001234567' },
    update: {},
    create: {
      name: 'Demo Matbaacı',
      phone: '+905001234567',
      email: 'demo@matbaa.com',
      passwordHash,
      role: 'PRINTSHOP_OWNER',
      printshopId: shop.id,
    },
  })

  // Başlangıç şablonları
  const templates = [
    { name: 'Klasik Altın', category: 'klasik', isPublic: true },
    { name: 'Modern Sade', category: 'modern', isPublic: true },
    { name: 'Romantik Pembe', category: 'romantik', isPublic: true },
    { name: 'Geleneksel Kırmızı', category: 'geleneksel', isPublic: true },
    { name: 'Dini Lacivert', category: 'dini', isPublic: true },
  ]

  for (const tpl of templates) {
    await prisma.template.upsert({
      where: { id: `seed-${tpl.name.toLowerCase().replace(/\s/g, '-')}` },
      update: {},
      create: {
        id: `seed-${tpl.name.toLowerCase().replace(/\s/g, '-')}`,
        name: tpl.name,
        category: tpl.category,
        isPublic: tpl.isPublic,
        printshopId: shop.id,
      },
    })
  }

  console.log(`Seed tamamlandı. ${templates.length} şablon eklendi.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
