import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  if (user.role === 'SUPER_ADMIN') {
    redirect('/admin/dashboard')
  }

  if (user.role === 'ADMIN') {
    redirect('/store/dashboard')
  }

  if (user.role === 'CASHIER') {
    redirect('/pos')
  }

  redirect('/login')
}
