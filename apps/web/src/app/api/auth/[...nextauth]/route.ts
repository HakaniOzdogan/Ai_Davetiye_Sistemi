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
          const res = await fetch(`${process.env['NEXTAUTH_API_URL'] ?? 'http://localhost:4000/api/v1'}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: credentials.phone, password: credentials.password }),
          })

          if (!res.ok) return null

          const { data } = await res.json()
          return {
            id: data.user.id,
            name: data.user.id,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            role: data.user.role,
            printshopId: data.user.printshopId,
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
        token['accessToken'] = (user as { accessToken: string }).accessToken
        token['refreshToken'] = (user as { refreshToken: string }).refreshToken
        token['role'] = (user as { role: string }).role
        token['printshopId'] = (user as { printshopId?: string }).printshopId
      }
      return token
    },
    async session({ session, token }) {
      session.user = {
        ...session.user,
        id: token.sub ?? '',
        role: token['role'] as string,
        printshopId: token['printshopId'] as string | undefined,
        accessToken: token['accessToken'] as string,
      }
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
