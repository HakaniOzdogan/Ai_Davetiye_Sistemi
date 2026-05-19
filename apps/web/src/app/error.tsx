'use client'

// ERROR_STATES.md §7 — 500 hata sayfası
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-50 px-4">
      <div className="text-center">
        <p className="text-8xl font-serif text-brand-200">500</p>
        <h1 className="mt-4 text-2xl font-semibold text-gray-800">Bir şeyler ters gitti</h1>
        <p className="mt-2 text-gray-500 max-w-sm mx-auto">
          Beklenmeyen bir hata oluştu. Sorun devam ederse lütfen matbaanızla iletişime geçin.
        </p>
        <button
          onClick={reset}
          className="mt-6 px-5 py-2.5 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 transition-colors"
        >
          Tekrar Dene
        </button>
      </div>
    </div>
  )
}
