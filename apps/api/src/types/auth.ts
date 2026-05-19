export type UserRole = 'PRINTSHOP_OWNER' | 'PRINTSHOP_STAFF' | 'CUSTOMER'

export interface JwtPayload {
  sub: string       // userId
  role: UserRole
  printshopId?: string
  iat?: number
  exp?: number
}
