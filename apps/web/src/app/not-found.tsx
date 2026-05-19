// ERROR_STATES.md §7 — 404 sayfası
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-50 px-4">
      <div className="text-center">
        <p className="text-8xl font-serif text-brand-200">404</p>
        <h1 className="mt-4 text-2xl font-semibold text-gray-800">Sayfa bulunamadı</h1>
        <p className="mt-2 text-gray-500">Aradığınız sayfa taşınmış veya silinmiş olabilir.</p>
        <a
          href="/orders"
          className="mt-6 inline-block px-5 py-2.5 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 transition-colors"
        >
          Ana sayfaya dön
        </a>
      </div>
    </div>
  )
}
