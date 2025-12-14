import { z } from 'zod'

export const saleItemSchema = z.object({
  product_id: z.string().uuid(),
  product_name: z.string(),
  quantity: z.number().int().min(1),
  unit_price: z.number().min(0),
  total: z.number().min(0),
})

export const saleSchema = z.object({
  store_id: z.string().uuid(),
  subtotal: z.number().min(0),
  tax: z.number().min(0).default(0),
  discount: z.number().min(0).default(0),
  total_amount: z.number().min(0),
  payment_method: z.string().min(1),
  items: z.array(saleItemSchema).min(1, 'At least one item is required'),
})

export type SaleFormData = z.infer<typeof saleSchema>
export type SaleItemFormData = z.infer<typeof saleItemSchema>
