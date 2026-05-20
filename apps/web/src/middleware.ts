import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/login', '/register', '/forgot-password']

// NextAuth v4/v5 her ikisindeki olası session cookie adları
const SESSION_COOKIE_NAMES = [
  'next-auth.session-token',
  '__Secure-next-auth.session-token',
  'authjs.session-token',
  '__Secure-authjs.session-token',
]

function hasSessionCookie(req: NextRequest): boolean {
  return SESSION_COOKIE_NAMES.some((name) => !!req.cookies.get(name)?.value)
}

export function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname

  // Statik dosyalar ve auth API — dokunma
  if (
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'))
  const isLoggedIn = hasSessionCookie(req)

  // Giriş yapmamış kullanıcı korumalı sayfaya erişmeye çalışıyor
  if (!isLoggedIn && !isPublic) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', req.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Giriş yapmış kullanıcı /login veya /register'a gidiyor
  if (isLoggedIn && isPublic) {
    return NextResponse.redirect(new URL('/orders', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api/auth|_next|favicon|.*\\.png|.*\\.svg|.*\\.ico).*)'],
}
