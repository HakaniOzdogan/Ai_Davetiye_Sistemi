'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export default function LoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('credentials', { phone, password, redirect: false })

    if (result?.error) {
      setError('Telefon numarası veya şifre hatalı. Lütfen tekrar deneyin.')
    } else {
      router.push('/orders')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex">
      {/* Sol: Marka Paneli */}
      <div
        className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12"
        style={{ background: 'linear-gradient(145deg, #FAF6EE 0%, #F3EBD8 50%, #F9F0D6 100%)' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-gold-600 text-3xl font-serif leading-none">❧</span>
          <span className="font-display text-h2 text-kahve-900 tracking-tight">DavetiyeAI</span>
        </div>

        <div className="card-invite text-center mx-auto w-full max-w-sm">
          <p className="text-caption text-muted uppercase tracking-widest mb-4">Örnek Davetiye</p>
          <div className="w-12 h-px bg-gold-300 mx-auto mb-5" />
          <p className="font-invite text-kahve-700 leading-relaxed">
            "…aranıza sevgi ve merhamet koymuştur."
          </p>
          <p className="text-caption text-muted mt-2 mb-5">(Rum Suresi, 30:21)</p>
          <p className="font-display text-h2 text-kahve-900 mb-1">Ahmet & Ayşe</p>
          <p className="text-body-sm text-muted">15 Haziran 2025 · Grand Hotel Antalya</p>
          <div className="w-12 h-px bg-gold-300 mx-auto mt-5" />
        </div>

        <div>
          <p className="font-display text-h1 text-kahve-900 text-balance leading-snug mb-3">
            Matbaanızı dijitale taşıyın.
          </p>
          <p className="text-body text-muted">
            AI destekli metin üretimi, baskıya hazır PDF ve sipariş yönetimi tek platformda.
          </p>
        </div>
      </div>

      {/* Sağ: Form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-page">
        <div className="flex items-center gap-2 mb-10 lg:hidden">
          <span className="text-gold-600 text-2xl font-serif">❧</span>
          <span className="font-display text-h2 text-kahve-900">DavetiyeAI</span>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="font-display text-h1 text-kahve-900 mb-2">Hoş geldiniz</h1>
            <p className="text-body text-muted">Matbaa panelinize giriş yapın.</p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-3 p-4 rounded-lg bg-error-light border border-error-border">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-0.5 text-error-DEFAULT">
                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8 5v4M8 10.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <p className="text-body-sm text-error-text">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Telefon numarası"
              type="tel"
              placeholder="+90 500 123 45 67"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              autoComplete="tel"
            />
            <div>
              <Input
                label="Şifre"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <div className="mt-1.5 text-right">
                <Link href="/forgot-password" className="text-caption text-gold-700 hover:text-gold-500 transition-colors">
                  Şifremi unuttum
                </Link>
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full mt-2">
              Giriş Yap
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-light text-center">
            <p className="text-body-sm text-muted">
              Hesabınız yok mu?{' '}
              <Link href="/register" className="text-gold-700 font-medium hover:text-gold-500 transition-colors">
                Ücretsiz kaydolun
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
