import { z } from 'zod'

export const storeSchema = z.object({
  name: z.string().min(2, 'Store name must be at least 2 characters'),
  logo_url: z.string().url().optional().or(z.literal('')),
  currency: z.string().default('USD'),
  tax_rate: z.number().min(0).max(100, 'Tax rate must be between 0 and 100'),
  theme_color: z.enum(['red', 'blue', 'orange', 'green', 'black']).default('blue'),
})

export type StoreFormData = z.infer<typeof storeSchema>

export const storeSettingsSchema = z.object({
  tax_rate: z.number().min(0).max(100),
  currency: z.string().min(1),
  receipt_footer: z.string().optional(),
  theme_color: z.enum(['red', 'blue', 'orange', 'green', 'black']),
})

export type StoreSettingsFormData = z.infer<typeof storeSettingsSchema>
