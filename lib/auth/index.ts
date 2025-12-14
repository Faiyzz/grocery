import { createClient } from '@/lib/supabase/server'
import { User, UserRole } from '@/types'
import { cache } from 'react'

export const getCurrentUser = cache(async () => {
  const supabase = await createClient()

  const { data: { user: authUser } } = await supabase.auth.getUser()

  if (!authUser) {
    return null
  }

  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .single()

  return user
})

export async function requireAuth() {
  const user = await getCurrentUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  return user
}

export async function requireRole(allowedRoles: UserRole[]) {
  const user = await requireAuth()

  if (!allowedRoles.includes(user.role)) {
    throw new Error('Forbidden: Insufficient permissions')
  }

  return user
}

export async function requireSuperAdmin() {
  return requireRole(['SUPER_ADMIN'])
}

export async function requireAdmin() {
  return requireRole(['SUPER_ADMIN', 'ADMIN'])
}

export async function requireStoreAccess(storeId: string) {
  const user = await requireAuth()

  if (user.role === 'SUPER_ADMIN') {
    return user
  }

  if (user.store_id !== storeId) {
    throw new Error('Forbidden: Access denied to this store')
  }

  return user
}

export function getUserRole(user: User | null): UserRole | null {
  return user?.role || null
}

export function isSuperAdmin(user: User | null): boolean {
  return user?.role === 'SUPER_ADMIN'
}

export function isAdmin(user: User | null): boolean {
  return user?.role === 'ADMIN'
}

export function isCashier(user: User | null): boolean {
  return user?.role === 'CASHIER'
}

export function canAccessStore(user: User | null, storeId: string): boolean {
  if (!user) return false
  if (user.role === 'SUPER_ADMIN') return true
  return user.store_id === storeId
}
