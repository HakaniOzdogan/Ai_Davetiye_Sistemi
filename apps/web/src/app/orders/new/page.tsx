'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'

const STEPS = ['Müşteri Bilgileri', 'Şablon Seç', 'Tarih & Notlar']
interface Template { id: string; name: string; category: string; thumbnailUrl: string | null }

export default function NewOrderPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const { success, error: showError } = useToast()
  const token = (session?.user as { accessToken?: string })?.accessToken
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ customerName: '', customerPhone: '', templateId: '', quantity: '100', deliveryDate: '', notes: '' })

  const { data: templatesData } = useQuery({
    queryKey: ['templates'],
    queryFn: () => api.get<{ data: Template[] }>('/templates', token),
    enabled: !!token,
  })

  const createMutation = useMutation({
    mutationFn: () => api.post<{ data: { id: string } }>('/orders', {
      customerId: 'seed-user-001',
      templateId: form.templateId || undefined,
      quantity: parseInt(form.quantity),
      deliveryDate: form.deliveryDate || undefined,
      notes: form.notes || undefined,
    }, token),
    onSuccess: (res) => { success('Sipariş oluşturuldu!'); router.push(`/orders/${res.data.id}`) },
    onError: () => showError('Sipariş oluşturulurken hata oluştu.'),
  })

  const templates = templatesData?.data ?? []
  const upd = (f: string, v: string) => setForm(prev => ({ ...prev, [f]: v }))

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => router.back()} className="text-muted hover:text-body transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        </button>
        <div>
          <h1 className="font-display text-h1 text-kahve-900">Yeni Sipariş</h1>
          <p className="text-body text-muted">Adım {step + 1} / {STEPS.length} — {STEPS[step]}</p>
        </div>
      </div>

      <div className="flex gap-1 mb-6">
        {STEPS.map((_, i) => <div key={i} className={['flex-1 h-1 rounded-full transition-all', i <= step ? 'bg-gold-400' : 'bg-bej-300'].join(' ')} />)}
      </div>

      <div className="card-standard">
        {step === 0 && (
          <div className="space-y-5">
            <h2 className="font-display text-h2 text-kahve-900">Müşteri Bilgileri</h2>
            <Input label="Ad Soyad" placeholder="Fatma Yıldız" value={form.customerName} onChange={e => upd('customerName', e.target.value)} required />
            <Input label="Telefon" type="tel" placeholder="+90 555 123 45 67" value={form.customerPhone} onChange={e => upd('customerPhone', e.target.value)} required />
            <Button onClick={() => { if (!form.customerName) return showError('Müşteri adı zorunludur.'); setStep(1) }} variant="primary" size="lg" className="w-full">Devam Et →</Button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-display text-h2 text-kahve-900">Şablon Seç</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {templates.map(tpl => (
                <button key={tpl.id} onClick={() => upd('templateId', tpl.id)}
                  className={['rounded-lg border-2 p-3 text-left transition-all', form.templateId === tpl.id ? 'border-gold-400 bg-gold-50' : 'border-bej-300 hover:border-gold-300'].join(' ')}>
                  <div className="aspect-[3/4] bg-krem-200 rounded-md mb-2 flex items-center justify-center">
                    {tpl.thumbnailUrl ? <img src={tpl.thumbnailUrl} alt="" className="w-full h-full object-cover rounded-md" /> : <span className="text-gold-300 text-2xl font-serif">❧</span>}
                  </div>
                  <p className="text-body-sm font-medium text-primary truncate">{tpl.name}</p>
                  <p className="text-caption text-muted capitalize">{tpl.category}</p>
                </button>
              ))}
              <button onClick={() => upd('templateId', '')} className={['rounded-lg border-2 p-3 text-left transition-all', !form.templateId ? 'border-bej-400 bg-bej-100' : 'border-bej-300 hover:border-bej-400'].join(' ')}>
                <div className="aspect-[3/4] bg-bej-200 rounded-md mb-2 flex items-center justify-center"><span className="text-kahve-300 text-2xl">+</span></div>
                <p className="text-body-sm font-medium text-muted">Şablon Yok</p>
              </button>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => setStep(0)} variant="secondary" size="lg" className="flex-1">← Geri</Button>
              <Button onClick={() => setStep(2)} variant="primary" size="lg" className="flex-1">Devam Et →</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-display text-h2 text-kahve-900">Tarih & Detaylar</h2>
            <Input label="Adet" type="number" min="1" value={form.quantity} onChange={e => upd('quantity', e.target.value)} required />
            <Input label="Teslim Tarihi" type="date" value={form.deliveryDate} onChange={e => upd('deliveryDate', e.target.value)} hint="Opsiyonel" />
            <div className="flex flex-col gap-1.5">
              <label className="text-label font-medium text-kahve-700 uppercase tracking-wider">Notlar</label>
              <textarea placeholder="Özel istekler, baskı notları…" value={form.notes} onChange={e => upd('notes', e.target.value)} rows={3} className="input-field h-auto resize-none py-3" />
            </div>
            <div className="flex gap-3">
              <Button onClick={() => setStep(1)} variant="secondary" size="lg" className="flex-1">← Geri</Button>
              <Button onClick={() => createMutation.mutate()} variant="primary" size="lg" className="flex-1" loading={createMutation.isPending}>Sipariş Oluştur</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
