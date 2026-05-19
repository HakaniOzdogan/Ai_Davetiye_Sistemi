'use client'

// ONBOARDING.md §4 — Renk kodlu sipariş durum rozet'leri
const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  DRAFT: { label: 'Taslak', className: 'bg-gray-100 text-gray-600' },
  AWAITING_APPROVAL: { label: 'Onay Bekliyor', className: 'bg-yellow-100 text-yellow-700' },
  APPROVED: { label: 'Onaylandı', className: 'bg-green-100 text-green-700' },
  PRINTING: { label: 'Baskıda', className: 'bg-blue-100 text-blue-700' },
  COMPLETED: { label: 'Tamamlandı', className: 'bg-emerald-100 text-emerald-700' },
  CANCELLED: { label: 'İptal', className: 'bg-red-100 text-red-600' },
}

export function OrderStatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] ?? { label: status, className: 'bg-gray-100 text-gray-600' }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  )
}
