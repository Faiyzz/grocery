import { Database } from './database'

export type User = Database['public']['Tables']['users']['Row']
export type Store = Database['public']['Tables']['stores']['Row']
export type Product = Database['public']['Tables']['products']['Row']
export type Sale = Database['public']['Tables']['sales']['Row']
export type SaleItem = Database['public']['Tables']['sale_items']['Row']
export type StockMovement = Database['public']['Tables']['stock_movements']['Row']
export type StoreSettings = Database['public']['Tables']['store_settings']['Row']
export type GlobalSettings = Database['public']['Tables']['global_settings']['Row']

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'CASHIER'
export type StockMovementType = 'IN' | 'OUT'
export type ThemeColor = 'red' | 'blue' | 'orange' | 'green' | 'black'

export interface DashboardStats {
  todaysSales: number
  totalProducts: number
  lowStockCount: number
  totalTransactions: number
}

export interface SalesChartData {
  date: string
  sales: number
}

export interface TopProduct {
  id: string
  name: string
  sales: number
  revenue: number
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface SaleWithItems extends Sale {
  items: SaleItem[]
  cashier: User
}

export interface ProductWithStock extends Product {
  isLowStock: boolean
}
