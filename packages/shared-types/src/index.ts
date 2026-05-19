// Ortak TypeScript tipleri — API_REFERENCE.md'den türetildi

export type UserRole = 'PRINTSHOP_OWNER' | 'PRINTSHOP_STAFF' | 'CUSTOMER'

export type OrderStatus =
  | 'DRAFT'
  | 'AWAITING_APPROVAL'
  | 'APPROVED'
  | 'PRINTING'
  | 'COMPLETED'
  | 'CANCELLED'

export type GenerationMode = 'HAZIR_SABLON' | 'KISISELLESTIME' | 'SIFIRDAN'
export type InvitationTone = 'resmi' | 'samimi' | 'siirsel' | 'geleneksel'
export type InvitationLanguage = 'Turkce' | 'Osmanlica' | 'Ingilizce'
export type ReligiousMode = 'laik' | 'dini'

export interface ApiResponse<T> {
  data: T
  meta?: {
    page: number
    limit: number
    total: number
  }
}

export interface ApiError {
  error: {
    code: string
    message: string
  }
}

export interface User {
  id: string
  name: string
  phone: string
  email?: string
  role: UserRole
  printshopId?: string
}

export interface PrintShop {
  id: string
  name: string
  address?: string
  phone?: string
  logoUrl?: string
  selfServiceUrl: string
  active: boolean
}

export interface Order {
  id: string
  status: OrderStatus
  quantity: number
  deliveryDate?: string
  notes?: string
  approvedAt?: string
  createdAt: string
  updatedAt: string
  customer: Pick<User, 'id' | 'name' | 'phone'>
  printshop?: Pick<PrintShop, 'id' | 'name'>
  template?: Template
  design?: Design
}

export interface Template {
  id: string
  name: string
  category: string
  thumbnailUrl?: string
  fileUrl?: string
  isPublic: boolean
  createdAt: string
}

export interface Design {
  id: string
  orderId: string
  layoutData: DesignLayoutData
  previewUrl?: string
  pdfUrl?: string
  version: number
  updatedAt: string
}

export interface DesignLayoutData {
  version: number
  canvas: {
    width: number
    height: number
    unit: string
    bleed: number
  }
  background: {
    color: string
    imageUrl: string | null
  }
  elements: DesignElement[]
}

export interface DesignElement {
  id: string
  type: 'text' | 'image' | 'shape'
  x: number
  y: number
  width: number
  height: number
  [key: string]: unknown
}

export interface AiTextRequest {
  orderId: string
  mod: GenerationMode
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
  sablon?: string
  verseId?: string
  duaType?: 'klasik' | 'genisletilmis' | 'salihat'
}

export type SseEvent =
  | { type: 'start'; aiTextId: string }
  | { type: 'token'; content: string }
  | { type: 'done'; fullText: string; durationMs: number }
  | { type: 'error'; message: string }
