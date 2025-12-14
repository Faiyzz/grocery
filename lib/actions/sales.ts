'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAuth, requireStoreAccess } from '@/lib/auth'
import { saleSchema } from '@/lib/validations/sale'
import { revalidatePath } from 'next/cache'
import { generateInvoiceNumber } from '@/lib/utils/format'

export async function createSale(data: any) {
  const user = await requireAuth()
  const supabase = await createClient()

  const parsed = saleSchema.safeParse(data)

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  await requireStoreAccess(parsed.data.store_id)

  const invoiceNumber = generateInvoiceNumber()

  const { data: sale, error: saleError } = await supabase
    .from('sales')
    .insert({
      store_id: parsed.data.store_id,
      invoice_number: invoiceNumber,
      subtotal: parsed.data.subtotal,
      tax: parsed.data.tax,
      discount: parsed.data.discount,
      total_amount: parsed.data.total_amount,
      payment_method: parsed.data.payment_method,
      cashier_id: user.id,
    })
    .select()
    .single()

  if (saleError) {
    return { error: saleError.message }
  }

  const saleItems = parsed.data.items.map(item => ({
    sale_id: sale.id,
    product_id: item.product_id,
    product_name: item.product_name,
    quantity: item.quantity,
    unit_price: item.unit_price,
    total: item.total,
  }))

  const { error: itemsError } = await supabase
    .from('sale_items')
    .insert(saleItems)

  if (itemsError) {
    await supabase.from('sales').delete().eq('id', sale.id)
    return { error: itemsError.message }
  }

  for (const item of parsed.data.items) {
    const { data: product } = await supabase
      .from('products')
      .select('quantity')
      .eq('id', item.product_id)
      .single()

    if (product) {
      await supabase
        .from('products')
        .update({ quantity: product.quantity - item.quantity })
        .eq('id', item.product_id)

      await supabase
        .from('stock_movements')
        .insert({
          store_id: parsed.data.store_id,
          product_id: item.product_id,
          type: 'OUT',
          quantity: item.quantity,
          reason: `Sale ${invoiceNumber}`,
          user_id: user.id,
        })
    }
  }

  revalidatePath('/pos')
  revalidatePath('/store/sales')

  return { data: sale }
}

export async function getSales(storeId: string, limit?: number) {
  await requireStoreAccess(storeId)
  const supabase = await createClient()

  let query = supabase
    .from('sales')
    .select(`
      *,
      cashier:users!sales_cashier_id_fkey(name, email)
    `)
    .eq('store_id', storeId)
    .order('created_at', { ascending: false })

  if (limit) {
    query = query.limit(limit)
  }

  const { data, error } = await query

  if (error) throw error
  return data
}

export async function getSale(id: string) {
  const supabase = await createClient()

  const { data: sale, error } = await supabase
    .from('sales')
    .select(`
      *,
      items:sale_items(*),
      cashier:users!sales_cashier_id_fkey(name, email)
    `)
    .eq('id', id)
    .single()

  if (error) throw error

  await requireStoreAccess(sale.store_id)
  return sale
}

export async function getTodaysSales(storeId: string) {
  await requireStoreAccess(storeId)
  const supabase = await createClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const { data, error } = await supabase
    .from('sales')
    .select('total_amount')
    .eq('store_id', storeId)
    .gte('created_at', today.toISOString())

  if (error) throw error

  const total = data.reduce((sum, sale) => sum + sale.total_amount, 0)
  return total
}

export async function getSalesCount(storeId: string) {
  await requireStoreAccess(storeId)
  const supabase = await createClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const { count, error } = await supabase
    .from('sales')
    .select('*', { count: 'exact', head: true })
    .eq('store_id', storeId)
    .gte('created_at', today.toISOString())

  if (error) throw error
  return count || 0
}
