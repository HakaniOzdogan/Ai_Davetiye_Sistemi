'use client'

import Link from 'next/link'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-screen bg-page flex flex-col items-center justify-center px-6 text-center">
      <span className="text-error-light font-display text-[120px] leading-none select-none mb-2">500</span>
      <h1 className="font-display text-h1 text-kahve-900 mb-3">Bir şeyler ters gitti</h1>
      <p className="text-body text-muted max-w-sm mb-8">
        Beklenmeyen bir hata oluştu. Sayfayı yenilemeyi deneyin; sorun devam ederse matbaanızla iletişime geçin.
      </p>
      <div className="flex gap-3">
        <button onClick={reset} className="btn-primary inline-flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
          </svg>
          Tekrar Dene
        </button>
        <Link href="/orders" className="btn-secondary inline-flex items-center gap-2">
          Ana Sayfaya Dön
        </Link>
      </div>
      <div className="mt-16 text-gold-300 font-serif text-4xl select-none">❧</div>
    </div>
  )
}
