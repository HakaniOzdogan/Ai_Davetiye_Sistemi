import NextAuth, { type NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        phone: { label: 'Telefon', type: 'text' },
        password: { label: 'Şifre', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.phone || !credentials?.password) return null
        try {
          const res = await fetch(
            `${process.env['NEXTAUTH_API_URL'] ?? 'http://localhost:4000/api/v1'}/auth/login`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ phone: credentials.phone, password: credentials.password }),
            }
          )
          if (!res.ok) return null
          const { data } = await res.json()
          return {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email ?? null,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            role: data.user.role,
            printshopId: data.user.printshopId ?? null,
          }
        } catch {
          return null
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = (user as Record<string, unknown>).accessToken as string
        token.refreshToken = (user as Record<string, unknown>).refreshToken as string
        token.role = (user as Record<string, unknown>).role as string
        token.printshopId = (user as Record<string, unknown>).printshopId as string | null
        token.sub = user.id
      }
      return token
    },
    async session({ session, token }) {
      session.user = {
        ...session.user,
        id: token.sub ?? '',
        role: token.role as string,
        printshopId: token.printshopId as string | null,
        accessToken: token.accessToken as string,
      } as typeof session.user & { id: string; role: string; printshopId: string | null; accessToken: string }
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: { strategy: 'jwt' },
  secret: process.env['NEXTAUTH_SECRET'],
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
