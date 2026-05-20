// §5.4 — Rozetler ve §5.5 — Sipariş Durum Göstergesi
import type { ReactNode } from 'react'

type BadgeVariant = 'default' | 'gold' | 'success' | 'warning' | 'error'

// §5.4
const BADGE_STYLES: Record<BadgeVariant, string> = {
  default: 'bg-bej-200 text-kahve-700 border-bej-300',
  gold:    'bg-gold-100 text-gold-700 border-gold-300',
  success: 'bg-success-light text-success-text border-success-border',
  warning: 'bg-warning-light text-warning-text border-warning-border',
  error:   'bg-error-light text-error-text border-error-border',
}

export function Badge({
  variant = 'default',
  children,
}: {
  variant?: BadgeVariant
  children: ReactNode
}) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border',
        'text-label font-medium',
        BADGE_STYLES[variant],
      ].join(' ')}
    >
      {children}
    </span>
  )
}

// §5.5 — Sipariş Durum Rozeti — tasarım sistemi renkleriyle
type OrderStatus = 'DRAFT' | 'AWAITING_APPROVAL' | 'APPROVED' | 'PRINTING' | 'COMPLETED' | 'CANCELLED'

const STATUS_CONFIG: Record<OrderStatus, { label: string; variant: BadgeVariant; icon: string }> = {
  DRAFT:             { label: 'Taslak',        variant: 'default', icon: '✏️' },
  AWAITING_APPROVAL: { label: 'Onay Bekliyor', variant: 'warning', icon: '⏰' },
  APPROVED:          { label: 'Onaylandı',     variant: 'success', icon: '✓' },
  PRINTING:          { label: 'Baskıda',       variant: 'gold',    icon: '🖨' },
  COMPLETED:         { label: 'Tamamlandı',    variant: 'success', icon: '✓' },
  CANCELLED:         { label: 'İptal',         variant: 'error',   icon: '✕' },
}

export function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status as OrderStatus] ?? { label: status, variant: 'default' as BadgeVariant, icon: '' }
  return (
    <Badge variant={config.variant}>
      {config.icon && <span className="text-[10px]">{config.icon}</span>}
      {config.label}
    </Badge>
  )
}
