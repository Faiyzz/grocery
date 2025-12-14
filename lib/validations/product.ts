import { z } from 'zod'

export const productSchema = z.object({
  name: z.string().min(2, 'Product name must be at least 2 characters'),
  sku: z.string().min(1, 'SKU is required'),
  barcode: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  brand: z.string().optional(),
  purchase_price: z.number().min(0, 'Purchase price must be positive'),
  selling_price: z.number().min(0, 'Selling price must be positive'),
  quantity: z.number().int().min(0, 'Quantity must be a positive integer').default(0),
  min_stock_level: z.number().int().min(0, 'Minimum stock level must be positive').default(10),
  expiry_date: z.string().optional(),
  supplier_id: z.string().uuid().optional(),
})

export type ProductFormData = z.infer<typeof productSchema>
