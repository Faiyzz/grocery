'use server'

import { createClient } from '@/lib/supabase/server'
import { requireSuperAdmin } from '@/lib/auth'
import { storeSchema } from '@/lib/validations/store'
import { revalidatePath } from 'next/cache'

export async function getStores() {
  await requireSuperAdmin()
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('stores')
    .select(`
      *,
      owner:users!stores_owner_id_fkey(name, email)
    `)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function getStore(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('stores')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export async function createStore(formData: FormData) {
  await requireSuperAdmin()

  const rawData = {
    name: formData.get('name') as string,
    logo_url: formData.get('logo_url') as string || '',
    currency: formData.get('currency') as string || 'USD',
    tax_rate: parseFloat(formData.get('tax_rate') as string) || 0,
    theme_color: formData.get('theme_color') as string || 'blue',
  }

  const parsed = storeSchema.safeParse(rawData)

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('stores')
    .insert(parsed.data)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  await supabase
    .from('store_settings')
    .insert({
      store_id: data.id,
      tax_rate: parsed.data.tax_rate,
      currency: parsed.data.currency,
      theme_color: parsed.data.theme_color,
    })

  revalidatePath('/admin/stores')
  return { data }
}

export async function updateStore(id: string, formData: FormData) {
  await requireSuperAdmin()

  const rawData = {
    name: formData.get('name') as string,
    logo_url: formData.get('logo_url') as string || '',
    currency: formData.get('currency') as string,
    tax_rate: parseFloat(formData.get('tax_rate') as string),
    theme_color: formData.get('theme_color') as string,
  }

  const parsed = storeSchema.safeParse(rawData)

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('stores')
    .update(parsed.data)
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/stores')
  return { success: true }
}

export async function deleteStore(id: string) {
  await requireSuperAdmin()
  const supabase = await createClient()

  const { error } = await supabase
    .from('stores')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/stores')
  return { success: true }
}

export async function getStoreStats(storeId: string) {
  const supabase = await createClient()

  const [productsCount, salesCount, todaySales] = await Promise.all([
    supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('store_id', storeId),

    supabase
      .from('sales')
      .select('*', { count: 'exact', head: true })
      .eq('store_id', storeId),

    supabase
      .from('sales')
      .select('total_amount')
      .eq('store_id', storeId)
      .gte('created_at', new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),
  ])

  const totalSales = todaySales.data?.reduce((sum, sale) => sum + sale.total_amount, 0) || 0

  return {
    productsCount: productsCount.count || 0,
    salesCount: salesCount.count || 0,
    todaysSales: totalSales,
  }
}
