'use client'

// ONBOARDING.md §4 — İlerleme Takibi, durum rozet'leri
// ERROR_STATES.md §2.1 — Boş durum
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { OrderStatusBadge } from './OrderStatusBadge'

interface Order {
  id: string
  status: string
  quantity: number
  deliveryDate: string | null
  createdAt: string
  customer: { id: string; name: string; phone: string }
  template: { id: string; name: string; thumbnailUrl: string | null } | null
}

export function OrderList({ accessToken }: { accessToken: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['orders'],
    queryFn: () => api.get<{ data: Order[] }>('/orders', accessToken),
  })

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 h-20 animate-pulse" />
        ))}
      </div>
    )
  }

  // ERROR_STATES.md §6 — Ağ hatası
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <p className="text-red-700 font-medium">Siparişler yüklenemedi</p>
        <p className="text-sm text-red-500 mt-1">İnternet bağlantınızı kontrol edin ve sayfayı yenileyin.</p>
        <button onClick={() => window.location.reload()} className="mt-3 text-sm text-red-700 underline">
          Yenile
        </button>
      </div>
    )
  }

  const orders = data?.data ?? []

  // ERROR_STATES.md §2.1 — Matbaacı sipariş listesi boş
  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <div className="text-6xl mb-4 opacity-30">🖨️</div>
        <h3 className="text-lg font-medium text-gray-800">Henüz sipariş yok</h3>
        <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
          Müşterileriniz self-servis portal üzerinden sipariş verebilir ya da siz onlar adına oluşturabilirsiniz.
        </p>
        <div className="mt-6 flex gap-3 justify-center">
          <a
            href="/orders/new"
            className="px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors"
          >
            Yeni Sipariş Oluştur
          </a>
          <button
            onClick={() => navigator.clipboard.writeText(`${window.location.origin}/order/self-service`)}
            className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
          >
            Self-Servis Linki Kopyala
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <a
          key={order.id}
          href={`/orders/${order.id}`}
          className="block bg-white rounded-xl border border-gray-200 p-5 hover:border-brand-300 hover:shadow-sm transition-all"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900">{order.customer.name}</span>
                <OrderStatusBadge status={order.status} />
              </div>
              <p className="text-sm text-gray-500 mt-0.5">
                {order.quantity} adet · {order.template?.name ?? 'Şablon seçilmemiş'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">
                {new Date(order.createdAt).toLocaleDateString('tr-TR')}
              </p>
              {order.deliveryDate && (
                <p className="text-xs text-gray-500 mt-1">
                  Teslim: {new Date(order.deliveryDate).toLocaleDateString('tr-TR')}
                </p>
              )}
            </div>
          </div>
        </a>
      ))}
    </div>
  )
}
