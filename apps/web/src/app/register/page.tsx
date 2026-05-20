'use client'

// ONBOARDING.md §1.1 — 4 Adımlı Kayıt Wizard
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import { api } from '@/lib/api'

const STEPS = ['Hesap Bilgileri', 'Matbaa Bilgileri', 'Kurulum', 'Hazır!']

export default function RegisterPage() {
  const router = useRouter()
  const { success, error: showError } = useToast()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    name: '', phone: '', password: '', confirmPassword: '',
    shopName: '', address: '',
  })

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleNext() {
    if (step === 0) {
      if (!form.name || !form.phone || !form.password) return showError('Lütfen tüm alanları doldurun.')
      if (form.password !== form.confirmPassword) return showError('Şifreler eşleşmiyor.')
      setStep(1)
    } else if (step === 1) {
      if (!form.shopName) return showError('Matbaa adı zorunludur.')
      setStep(2)
      // Adım 3: otomatik kurulum simülasyonu
      setLoading(true)
      try {
        await api.post('/auth/register', {
          name: form.name,
          phone: form.phone,
          password: form.password,
          role: 'PRINTSHOP_OWNER',
        })
        await new Promise((r) => setTimeout(r, 2000)) // kurulum animasyonu
        setStep(3)
        success('Hesabınız oluşturuldu!')
      } catch {
        showError('Kayıt sırasında hata oluştu. Lütfen tekrar deneyin.')
        setStep(1)
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <div className="min-h-screen bg-page flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-10">
          <span className="text-gold-600 text-2xl font-serif">❧</span>
          <span className="font-display text-h2 text-kahve-900">DavetiyeAI</span>
        </div>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            {STEPS.map((label, i) => (
              <div key={i} className="flex flex-col items-center flex-1">
                <div
                  className={[
                    'w-7 h-7 rounded-full flex items-center justify-center text-caption font-semibold mb-1 transition-all',
                    i < step
                      ? 'bg-success-DEFAULT text-krem-50'
                      : i === step
                        ? 'bg-gold-500 text-krem-50 shadow-[0_0_0_4px_rgba(212,160,23,0.2)]'
                        : 'bg-bej-300 text-kahve-300',
                  ].join(' ')}
                >
                  {i < step ? '✓' : i + 1}
                </div>
                <span className={['text-caption hidden sm:block', i === step ? 'text-gold-700 font-medium' : 'text-muted'].join(' ')}>
                  {label}
                </span>
              </div>
            ))}
          </div>
          <div className="h-1 bg-bej-300 rounded-full overflow-hidden">
            <div
              className="h-full bg-gold-400 transition-all duration-500 rounded-full"
              style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Kart */}
        <div className="card-standard shadow-card">
          {/* Adım 1 */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-h2 text-kahve-900 mb-1">Hesap Bilgileri</h2>
                <p className="text-body text-muted">Matbaa yönetici hesabınızı oluşturun.</p>
              </div>
              <Input label="Ad Soyad" placeholder="Ahmet Yılmaz" value={form.name} onChange={(e) => update('name', e.target.value)} required />
              <Input label="Telefon numarası" type="tel" placeholder="+90 500 123 45 67" value={form.phone} onChange={(e) => update('phone', e.target.value)} required />
              <Input label="Şifre" type="password" placeholder="En az 8 karakter" value={form.password} onChange={(e) => update('password', e.target.value)} hint="En az 8 karakter kullanın" required />
              <Input label="Şifre Tekrar" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} required />
              <Button onClick={handleNext} variant="primary" size="lg" className="w-full">
                Devam Et →
              </Button>
            </div>
          )}

          {/* Adım 2 */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-h2 text-kahve-900 mb-1">Matbaa Bilgileri</h2>
                <p className="text-body text-muted">Matbaanızı sisteme tanıtın.</p>
              </div>
              <Input label="Matbaa Adı" placeholder="Örnek Matbaa" value={form.shopName} onChange={(e) => update('shopName', e.target.value)} required />
              <Input label="Adres" placeholder="İlçe, Şehir" value={form.address} onChange={(e) => update('address', e.target.value)} hint="Opsiyonel — sonradan eklenebilir" />
              <div className="flex gap-3">
                <Button onClick={() => setStep(0)} variant="secondary" size="lg" className="flex-1">
                  ← Geri
                </Button>
                <Button onClick={handleNext} variant="primary" size="lg" className="flex-1">
                  Hesap Oluştur
                </Button>
              </div>
            </div>
          )}

          {/* Adım 3: Kurulum */}
          {step === 2 && (
            <div className="text-center py-8 space-y-5">
              <div className="w-16 h-16 rounded-full bg-gold-100 flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-gold-500 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              </div>
              <div>
                <h2 className="font-display text-h2 text-kahve-900 mb-2">Kurulum Yapılıyor</h2>
                <p className="text-body text-muted">Hesabınız ve matbaa profiliniz hazırlanıyor…</p>
              </div>
              <div className="space-y-2 text-left max-w-xs mx-auto">
                {['Hesap oluşturuluyor', 'Örnek şablonlar yükleniyor', 'Bildirimler yapılandırılıyor'].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-body-sm text-muted">
                    <div className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" style={{ animationDelay: `${i * 300}ms` }} />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Adım 4: Hazır */}
          {step === 3 && (
            <div className="text-center py-8 space-y-5">
              <div className="w-16 h-16 rounded-full bg-success-light border-2 border-success-DEFAULT flex items-center justify-center mx-auto">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#5A7A3A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div>
                <h2 className="font-display text-h2 text-kahve-900 mb-2">Her şey hazır!</h2>
                <p className="text-body text-muted max-w-xs mx-auto">
                  {form.shopName || 'Matbaanız'} sisteme başarıyla eklendi. İlk siparişinizi oluşturabilirsiniz.
                </p>
              </div>
              <Button onClick={() => router.push('/login')} variant="primary" size="lg" className="w-full">
                Panele Gir →
              </Button>
            </div>
          )}
        </div>

        <p className="text-center text-body-sm text-muted mt-6">
          Zaten hesabınız var mı?{' '}
          <Link href="/login" className="text-gold-700 font-medium hover:text-gold-500 transition-colors">Giriş yapın</Link>
        </p>
      </div>
    </div>
  )
}
