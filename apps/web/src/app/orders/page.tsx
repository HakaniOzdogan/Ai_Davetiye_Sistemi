// ONBOARDING.md §İlerleme Takibi — Sipariş listesi
// ERROR_STATES.md §2.1 — Boş durum
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '../api/auth/[...nextauth]/route'
import { OrderList } from '@/components/orders/OrderList'

export default async function OrdersPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <main className="min-h-screen bg-brand-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Siparişler</h1>
          <a
            href="/orders/new"
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            + Yeni Sipariş
          </a>
        </div>

        <OrderList accessToken={(session.user as { accessToken: string }).accessToken} />
      </div>
    </main>
  )
}
