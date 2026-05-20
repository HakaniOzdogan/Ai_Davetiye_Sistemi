'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'

// §6.3 Lucide ikon isimleri — SVG inline olarak dahil ediyoruz (paket yüklü)
const NAV_ITEMS = [
  {
    href: '/orders',
    label: 'Siparişler',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
  },
  {
    href: '/templates',
    label: 'Şablonlar',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    href: '/generate',
    label: 'AI Metin',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3L9.5 9.5L3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5L12 3z" />
      </svg>
    ),
  },
  {
    href: '/settings',
    label: 'Ayarlar',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const user = session?.user as { name?: string; role?: string } | undefined

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-surface border-r border-light flex flex-col z-40">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-light">
        <Link href="/orders" className="flex items-center gap-2.5 group">
          <span className="text-gold-600 text-2xl font-serif leading-none select-none">❧</span>
          <span className="font-display text-h3 text-kahve-900 tracking-tight group-hover:text-gold-700 transition-colors">
            DavetiyeAI
          </span>
        </Link>
      </div>

      {/* Navigasyon */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={[
                    'flex items-center gap-3 px-3 py-2.5 rounded-md text-body font-medium transition-colors',
                    active
                      ? 'bg-gold-100 text-gold-700'
                      : 'text-kahve-500 hover:bg-bej-200 hover:text-kahve-700',
                  ].join(' ')}
                >
                  <span className={active ? 'text-gold-600' : 'text-kahve-300'}>{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Kullanıcı bilgisi */}
      <div className="px-3 py-4 border-t border-light">
        <div className="flex items-center gap-3 px-3 py-2.5">
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-gold-200 flex items-center justify-center shrink-0">
            <span className="text-gold-700 text-caption font-semibold">
              {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-body-sm font-medium text-primary truncate">{user?.name ?? 'Kullanıcı'}</p>
            <p className="text-caption text-muted truncate">
              {user?.role === 'PRINTSHOP_OWNER' ? 'Matbaa Sahibi' : 'Personel'}
            </p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full mt-1 flex items-center gap-2 px-3 py-2 rounded-md text-body-sm text-muted hover:text-error-text hover:bg-error-light transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Çıkış Yap
        </button>
      </div>
    </aside>
  )
}
