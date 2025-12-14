'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { User } from '@/types'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Users,
  Settings,
  Store as StoreIcon,
  DollarSign,
} from 'lucide-react'

interface DashboardNavProps {
  user: User
}

export function DashboardNav({ user }: DashboardNavProps) {
  const pathname = usePathname()

  const superAdminLinks = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/stores', label: 'Stores', icon: StoreIcon },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ]

  const adminLinks = [
    { href: '/store/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/store/products', label: 'Products', icon: Package },
    { href: '/store/sales', label: 'Sales', icon: DollarSign },
    { href: '/store/inventory', label: 'Inventory', icon: ShoppingCart },
    { href: '/store/reports', label: 'Reports', icon: BarChart3 },
    { href: '/store/users', label: 'Team', icon: Users },
    { href: '/store/settings', label: 'Settings', icon: Settings },
  ]

  const cashierLinks = [
    { href: '/pos', label: 'POS', icon: ShoppingCart },
    { href: '/pos/sales', label: 'Sales History', icon: BarChart3 },
  ]

  const links = user.role === 'SUPER_ADMIN'
    ? superAdminLinks
    : user.role === 'ADMIN'
    ? adminLinks
    : cashierLinks

  return (
    <nav className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-73px)] p-4">
      <ul className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = pathname === link.href || pathname.startsWith(link.href + '/')

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-slate-700 hover:bg-slate-100'
                )}
              >
                <Icon className="h-5 w-5" />
                {link.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
