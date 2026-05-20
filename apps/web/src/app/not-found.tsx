// ERROR_STATES.md §7 — 404, tasarım sistemi ile
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-page flex flex-col items-center justify-center px-6 text-center">
      <span className="text-gold-200 font-display text-[120px] leading-none select-none mb-2">404</span>
      <h1 className="font-display text-h1 text-kahve-900 mb-3">Sayfa bulunamadı</h1>
      <p className="text-body text-muted max-w-sm mb-8">
        Aradığınız sayfa taşınmış veya silinmiş olabilir. Ana sayfaya dönüp tekrar deneyin.
      </p>
      <Link
        href="/orders"
        className="btn-primary inline-flex items-center gap-2"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        Ana Sayfaya Dön
      </Link>
      <div className="mt-16 text-gold-300 font-serif text-4xl select-none">❧</div>
    </div>
  )
}
