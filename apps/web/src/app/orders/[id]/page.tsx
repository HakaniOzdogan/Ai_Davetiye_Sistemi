'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

interface OrderDetail {
  id: string; status: string; quantity: number; deliveryDate?: string
  notes?: string; createdAt: string; approvedAt?: string
  customer: { id: string; name: string; phone: string }
  printshop?: { id: string; name: string }
  template?: { id: string; name: string; thumbnailUrl?: string }
  design?: { id: string; previewUrl?: string; pdfUrl?: string; version: number }
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-body-sm text-muted shrink-0">{label}</span>
      <span className="text-body-sm text-primary font-medium text-right">{value}</span>
    </div>
  )
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: session } = useSession()
  const router = useRouter()
  const { success, error: showError } = useToast()
  const qc = useQueryClient()
  const token = (session?.user as { accessToken?: string })?.accessToken

  const { data, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => api.get<{ data: OrderDetail }>(`/orders/${id}`, token),
    enabled: !!token && !!id,
  })

  const exportMutation = useMutation({
    mutationFn: () => api.post<{ data: { jobId: string } }>(`/orders/${id}/export`, {}, token),
    onSuccess: () => success('PDF hazırlanıyor — hazır olduğunda bildirim alacaksınız.'),
    onError: () => showError('PDF oluşturulurken hata oluştu.'),
  })

  const statusMutation = useMutation({
    mutationFn: (status: string) => api.patch(`/orders/${id}/status`, { status }, token),
    onSuccess: () => { success('Sipariş durumu güncellendi.'); qc.invalidateQueries({ queryKey: ['order', id] }) },
    onError: () => showError('Durum güncellenemedi.'),
  })

  const order = data?.data

  if (isLoading) return (
    <div className="p-8 max-w-page mx-auto space-y-4">
      <div className="h-8 w-48 bg-bej-200 rounded-md animate-pulse-gold" />
      <div className="grid grid-cols-3 gap-6">
        {[1,2,3].map(i => <div key={i} className="h-64 bg-bej-200 rounded-lg animate-pulse-gold" />)}
      </div>
    </div>
  )

  if (!order) return <div className="p-8 text-center text-muted">Sipariş bulunamadı.</div>

  return (
    <div className="p-6 lg:p-8 max-w-page mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => router.back()} className="text-muted hover:text-body transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-h1 text-kahve-900">{order.customer.name}</h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-body-sm text-muted mt-0.5">
            Sipariş #{id?.slice(0, 8)} · {new Date(order.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sol */}
        <div className="space-y-4">
          <div className="card-standard">
            <h3 className="text-h4 text-primary mb-4 pb-3 border-b border-light">Müşteri</h3>
            <div className="space-y-2">
              <InfoRow label="Ad Soyad" value={order.customer.name} />
              <InfoRow label="Telefon" value={order.customer.phone} />
            </div>
          </div>
          <div className="card-standard">
            <h3 className="text-h4 text-primary mb-4 pb-3 border-b border-light">Sipariş Detayı</h3>
            <div className="space-y-2">
              <InfoRow label="Miktar" value={`${order.quantity} adet`} />
              <InfoRow label="Şablon" value={order.template?.name ?? '—'} />
              {order.deliveryDate && <InfoRow label="Teslim Tarihi" value={new Date(order.deliveryDate).toLocaleDateString('tr-TR')} />}
              {order.notes && (
                <div>
                  <p className="text-label text-muted uppercase tracking-wider mb-1">Notlar</p>
                  <p className="text-body-sm text-body bg-bej-100 p-3 rounded-md">{order.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Orta: Önizleme */}
        <div>
          <div className="card-invite text-center">
            <p className="text-caption text-muted uppercase tracking-widest mb-4">Davetiye Önizleme</p>
            <div className="w-12 h-px bg-gold-300 mx-auto mb-5" />
            {order.design?.previewUrl ? (
              <img src={order.design.previewUrl} alt="Davetiye önizleme" className="w-full rounded-md object-contain" />
            ) : (
              <div className="aspect-[148/210] bg-krem-200 rounded-md flex flex-col items-center justify-center text-center p-6">
                <span className="text-gold-300 text-5xl font-serif mb-3">❧</span>
                <p className="font-invite text-kahve-700 text-sm">Tasarım henüz oluşturulmadı</p>
              </div>
            )}
            <div className="w-12 h-px bg-gold-300 mx-auto mt-5" />
          </div>
        </div>

        {/* Sağ: Aksiyonlar */}
        <div className="space-y-4">
          <div className="card-standard">
            <h3 className="text-h4 text-primary mb-4 pb-3 border-b border-light">Durum Güncelle</h3>
            <div className="space-y-1.5">
              {['DRAFT','AWAITING_APPROVAL','APPROVED','PRINTING','COMPLETED'].map(s => (
                <button
                  key={s}
                  onClick={() => statusMutation.mutate(s)}
                  disabled={order.status === s || statusMutation.isPending}
                  className={['w-full flex items-center gap-2 px-3 py-2 rounded-md text-body-sm transition-colors', order.status === s ? 'bg-gold-100 text-gold-700 font-medium border border-gold-300' : 'text-muted hover:bg-bej-200 hover:text-body disabled:opacity-40'].join(' ')}
                >
                  <StatusBadge status={s} />
                  {order.status === s && <span className="ml-auto text-caption text-gold-500">Mevcut</span>}
                </button>
              ))}
            </div>
          </div>
          <div className="card-standard space-y-2">
            <Button variant="primary" className="w-full" onClick={() => exportMutation.mutate()} loading={exportMutation.isPending} disabled={!order.design}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
              PDF Oluştur
            </Button>
            {order.design?.pdfUrl && (
              <a href={order.design.pdfUrl} target="_blank" rel="noreferrer">
                <Button variant="secondary" className="w-full">PDF İndir</Button>
              </a>
            )}
            <Button variant="ghost" className="w-full" onClick={() => router.push(`/generate?orderId=${id}`)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3L9.5 9.5L3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5L12 3z"/></svg>
              AI Metin Üret
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
