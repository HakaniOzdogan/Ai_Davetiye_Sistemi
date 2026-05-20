import bcrypt from 'bcryptjs'
import { prisma } from './db.js'
import type { UserRole, OrderStatus } from '@prisma/client'

const DEFAULT_PASSWORD = 'Test1234!'
const DEFAULT_HASH = bcrypt.hashSync(DEFAULT_PASSWORD, 10)

let _phoneCounter = 5550000100

function nextPhone(): string {
  return `+9055${String(_phoneCounter++).padStart(7, '0')}`
}

export interface CreatedPrintshop {
  id: string
  name: string
  selfServiceSlug: string
}

export async function createPrintshop(overrides: { name?: string } = {}): Promise<CreatedPrintshop> {
  const name = overrides.name ?? `Test Matbaa ${Date.now()}`
  const slug = name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now()
  return prisma.printShop.create({
    data: { name, selfServiceSlug: slug },
    select: { id: true, name: true, selfServiceSlug: true },
  })
}

export interface CreatedUser {
  id: string
  phone: string
  password: string
  role: UserRole
  printshopId: string | null
}

export async function createUser(overrides: {
  role?: UserRole
  printshopId?: string
  phone?: string
  password?: string
} = {}): Promise<CreatedUser> {
  const phone = overrides.phone ?? nextPhone()
  const password = overrides.password ?? DEFAULT_PASSWORD
  const hash = password === DEFAULT_PASSWORD ? DEFAULT_HASH : bcrypt.hashSync(password, 10)

  const user = await prisma.user.create({
    data: {
      name: 'Test Kullanıcı',
      phone,
      passwordHash: hash,
      role: overrides.role ?? 'CUSTOMER',
      printshopId: overrides.printshopId ?? null,
    },
    select: { id: true, phone: true, role: true, printshopId: true },
  })

  return { ...user, password }
}

export interface CreatedOrder {
  id: string
  status: OrderStatus
  customerId: string
  printshopId: string
}

export async function createOrder(overrides: {
  customerId: string
  printshopId: string
  status?: OrderStatus
  templateId?: string
}): Promise<CreatedOrder> {
  const order = await prisma.order.create({
    data: {
      customerId: overrides.customerId,
      printshopId: overrides.printshopId,
      status: overrides.status ?? 'DRAFT',
      quantity: 100,
      templateId: overrides.templateId ?? null,
    },
    select: { id: true, status: true, customerId: true, printshopId: true },
  })

  // Her sipariş bir Design kaydıyla başlar
  await prisma.design.create({
    data: {
      orderId: order.id,
      layoutData: {},
      version: 1,
    },
  })

  return order
}

export interface CreatedTemplate {
  id: string
  printshopId: string
  isPublic: boolean
}

export async function createTemplate(overrides: {
  printshopId: string
  isPublic?: boolean
  category?: string
}): Promise<CreatedTemplate> {
  return prisma.template.create({
    data: {
      name: `Test Şablon ${Date.now()}`,
      category: (overrides.category as 'klasik') ?? 'klasik',
      printshopId: overrides.printshopId,
      isPublic: overrides.isPublic ?? false,
      thumbnailUrl: 'https://placeholder.test/thumb.jpg',
      fileUrl: 'https://placeholder.test/file.json',
    },
    select: { id: true, printshopId: true, isPublic: true },
  })
}
