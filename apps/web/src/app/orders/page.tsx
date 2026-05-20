'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { api } from '@/lib/api'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

interface Order {
  id: string; status: string; quantity: number; deliveryDate: string | null
  createdAt: string
  customer: { id: string; name: string; phone: string }
  template: { id: string; name: string; thumbnailUrl: string | null } | null
}

const FILTER_TABS = [
  { label: 'Tümü', value: '' },
  { label: 'Taslak', value: 'DRAFT' },
  { label: 'Onay Bekliyor', value: 'AWAITING_APPROVAL' },
  { label: 'Baskıda', value: 'PRINTING' },
  { label: 'Tamamlandı', value: 'COMPLETED' },
]

export default function OrdersPage() {
  const { data: session } = useSession()
  const token = (session?.user as { accessToken?: string })?.accessToken
  const [activeFilter, setActiveFilter] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['orders', activeFilter],
    queryFn: () =>
      api.get<{ data: Order[]; meta: { total: number } }>(
        `/orders${activeFilter ? `?status=${activeFilter}` : ''}`,
        token
      ),
    enabled: !!token,
  })

  const orders = data?.data ?? []
  const total = data?.meta?.total ?? 0

  const stats = [
    { label: 'Toplam Sipariş', value: total, color: 'text-kahve-900', bg: 'bg-bej-100' },
    { label: 'Onay Bekliyor', value: orders.filter(o => o.status === 'AWAITING_APPROVAL').length, color: 'text-warning-DEFAULT', bg: 'bg-warning-light' },
    { label: 'Baskıda', value: orders.filter(o => o.status === 'PRINTING').length, color: 'text-gold-600', bg: 'bg-gold-100' },
    { label: 'Tamamlandı', value: orders.filter(o => o.status === 'COMPLETED').length, color: 'text-success-DEFAULT', bg: 'bg-success-light' },
  ]

  return (
    <div className="p-6 lg:p-8 max-w-page mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-h1 text-kahve-900">Siparişler</h1>
          <p className="text-body text-muted mt-1">Tüm davetiye siparişlerinizi buradan yönetin.</p>
        </div>
        <Link href="/orders/new">
          <Button variant="primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Yeni Sipariş
          </Button>
        </Link>
      </div>

      {/* İstatistikler */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.label} className={`rounded-lg p-4 ${s.bg} border border-bej-300`}>
            <p className="text-caption text-muted uppercase tracking-wider mb-1">{s.label}</p>
            <p className={`font-display text-h1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filtreler */}
      <div className="flex gap-1 mb-6 bg-bej-100 rounded-lg p-1 w-fit border border-bej-300">
        {FILTER_TABS.map(tab => (
          <button
            key={tab.value}
            onClick={() => setActiveFilter(tab.value)}
            className={['px-3 py-1.5 rounded-md text-body-sm font-medium transition-colors', activeFilter === tab.value ? 'bg-gold-500 text-krem-50' : 'text-muted hover:text-body hover:bg-bej-200'].join(' ')}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Liste */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 rounded-lg bg-bej-200 animate-pulse-gold" />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-lg p-12 text-center border border-bej-300 bg-surface">
          <div className="w-16 h-16 rounded-full bg-bej-200 flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#B8A882" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
            </svg>
          </div>
          <h3 className="font-display text-h3 text-kahve-900 mb-2">Henüz sipariş yok</h3>
          <p className="text-body text-muted max-w-sm mx-auto mb-6">Müşterileriniz self-servis portal üzerinden sipariş verebilir ya da siz onlar adına oluşturabilirsiniz.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/orders/new"><Button variant="primary">Yeni Sipariş Oluştur</Button></Link>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {orders.map(order => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex items-center gap-4 p-4 rounded-lg bg-surface border border-light hover:border-gold-300 hover:bg-gold-50 transition-all group"
            >
              <div className="w-12 h-12 rounded-md bg-krem-200 border border-krem-300 shrink-0 flex items-center justify-center">
                {order.template?.thumbnailUrl
                  ? <img src={order.template.thumbnailUrl} alt="" className="w-full h-full object-cover rounded-md" />
                  : <span className="text-gold-300 text-lg font-serif">❧</span>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-body font-medium text-primary truncate">{order.customer.name}</span>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-body-sm text-muted">
                  {order.quantity} adet{order.template ? ` · ${order.template.name}` : ' · Şablon seçilmemiş'}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-caption text-muted">{new Date(order.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}</p>
                {order.deliveryDate && (
                  <p className="text-caption text-gold-600 mt-0.5">Teslim: {new Date(order.deliveryDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}</p>
                )}
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-bej-400 group-hover:text-gold-500 transition-colors shrink-0"><path d="M9 18l6-6-6-6"/></svg>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
