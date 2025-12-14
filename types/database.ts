export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'CASHIER'
export type StockMovementType = 'IN' | 'OUT'
export type ThemeColor = 'red' | 'blue' | 'orange' | 'green' | 'black'

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          name: string
          email: string
          role: UserRole
          store_id: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          email: string
          role?: UserRole
          store_id?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          role?: UserRole
          store_id?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      stores: {
        Row: {
          id: string
          name: string
          logo_url: string | null
          owner_id: string | null
          currency: string
          tax_rate: number
          theme_color: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          logo_url?: string | null
          owner_id?: string | null
          currency?: string
          tax_rate?: number
          theme_color?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          logo_url?: string | null
          owner_id?: string | null
          currency?: string
          tax_rate?: number
          theme_color?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          store_id: string
          name: string
          sku: string
          barcode: string | null
          category: string
          brand: string | null
          purchase_price: number
          selling_price: number
          quantity: number
          min_stock_level: number
          expiry_date: string | null
          supplier_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          name: string
          sku: string
          barcode?: string | null
          category: string
          brand?: string | null
          purchase_price: number
          selling_price: number
          quantity?: number
          min_stock_level?: number
          expiry_date?: string | null
          supplier_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          name?: string
          sku?: string
          barcode?: string | null
          category?: string
          brand?: string | null
          purchase_price?: number
          selling_price?: number
          quantity?: number
          min_stock_level?: number
          expiry_date?: string | null
          supplier_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      sales: {
        Row: {
          id: string
          store_id: string
          invoice_number: string
          subtotal: number
          tax: number
          discount: number
          total_amount: number
          payment_method: string
          cashier_id: string
          created_at: string
        }
        Insert: {
          id?: string
          store_id: string
          invoice_number: string
          subtotal: number
          tax?: number
          discount?: number
          total_amount: number
          payment_method: string
          cashier_id: string
          created_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          invoice_number?: string
          subtotal?: number
          tax?: number
          discount?: number
          total_amount?: number
          payment_method?: string
          cashier_id?: string
          created_at?: string
        }
      }
      sale_items: {
        Row: {
          id: string
          sale_id: string
          product_id: string
          product_name: string
          quantity: number
          unit_price: number
          total: number
        }
        Insert: {
          id?: string
          sale_id: string
          product_id: string
          product_name: string
          quantity: number
          unit_price: number
          total: number
        }
        Update: {
          id?: string
          sale_id?: string
          product_id?: string
          product_name?: string
          quantity?: number
          unit_price?: number
          total?: number
        }
      }
      stock_movements: {
        Row: {
          id: string
          store_id: string
          product_id: string
          type: StockMovementType
          quantity: number
          reason: string
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          store_id: string
          product_id: string
          type: StockMovementType
          quantity: number
          reason: string
          user_id: string
          created_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          product_id?: string
          type?: StockMovementType
          quantity?: number
          reason?: string
          user_id?: string
          created_at?: string
        }
      }
      store_settings: {
        Row: {
          id: string
          store_id: string
          tax_rate: number
          currency: string
          receipt_footer: string | null
          theme_color: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          tax_rate?: number
          currency?: string
          receipt_footer?: string | null
          theme_color?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          tax_rate?: number
          currency?: string
          receipt_footer?: string | null
          theme_color?: string
          created_at?: string
          updated_at?: string
        }
      }
      global_settings: {
        Row: {
          id: string
          default_tax_rate: number
          default_currency: string
          default_theme_color: string
          updated_at: string
        }
        Insert: {
          id?: string
          default_tax_rate?: number
          default_currency?: string
          default_theme_color?: string
          updated_at?: string
        }
        Update: {
          id?: string
          default_tax_rate?: number
          default_currency?: string
          default_theme_color?: string
          updated_at?: string
        }
      }
    }
  }
}
