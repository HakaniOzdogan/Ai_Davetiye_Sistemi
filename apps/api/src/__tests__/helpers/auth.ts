import jwt from 'jsonwebtoken'
import type { UserRole } from '@prisma/client'

const JWT_SECRET = process.env['JWT_SECRET'] ?? 'test-secret-key-davetiyeai'

export interface TokenOptions {
  userId: string
  role: UserRole
  printshopId?: string | null
  expiresIn?: string
}

export function generateToken(opts: TokenOptions): string {
  return jwt.sign(
    {
      sub: opts.userId,
      role: opts.role,
      printshopId: opts.printshopId ?? undefined,
    },
    JWT_SECRET,
    { expiresIn: (opts.expiresIn ?? '15m') as jwt.SignOptions['expiresIn'] }
  )
}

export function authHeader(opts: TokenOptions): string {
  return `Bearer ${generateToken(opts)}`
}

export function expiredToken(userId: string, role: UserRole): string {
  return jwt.sign({ sub: userId, role }, JWT_SECRET, { expiresIn: '-1s' })
}
