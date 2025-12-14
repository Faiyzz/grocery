'use server'

import { createClient } from '@/lib/supabase/server'
import { requireStoreAccess } from '@/lib/auth'
import { productSchema } from '@/lib/validations/product'
import { revalidatePath } from 'next/cache'

export async function getProducts(storeId: string) {
  await requireStoreAccess(storeId)
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', storeId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function getProduct(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error

  await requireStoreAccess(data.store_id)
  return data
}

export async function createProduct(storeId: string, formData: FormData) {
  await requireStoreAccess(storeId)

  const rawData = {
    name: formData.get('name') as string,
    sku: formData.get('sku') as string,
    barcode: formData.get('barcode') as string || undefined,
    category: formData.get('category') as string,
    brand: formData.get('brand') as string || undefined,
    purchase_price: parseFloat(formData.get('purchase_price') as string),
    selling_price: parseFloat(formData.get('selling_price') as string),
    quantity: parseInt(formData.get('quantity') as string) || 0,
    min_stock_level: parseInt(formData.get('min_stock_level') as string) || 10,
    expiry_date: formData.get('expiry_date') as string || undefined,
  }

  const parsed = productSchema.safeParse(rawData)

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .insert({
      ...parsed.data,
      store_id: storeId,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/store/products')
  return { data }
}

export async function updateProduct(id: string, formData: FormData) {
  const supabase = await createClient()

  const { data: product } = await supabase
    .from('products')
    .select('store_id')
    .eq('id', id)
    .single()

  if (!product) return { error: 'Product not found' }

  await requireStoreAccess(product.store_id)

  const rawData = {
    name: formData.get('name') as string,
    sku: formData.get('sku') as string,
    barcode: formData.get('barcode') as string || undefined,
    category: formData.get('category') as string,
    brand: formData.get('brand') as string || undefined,
    purchase_price: parseFloat(formData.get('purchase_price') as string),
    selling_price: parseFloat(formData.get('selling_price') as string),
    quantity: parseInt(formData.get('quantity') as string),
    min_stock_level: parseInt(formData.get('min_stock_level') as string),
    expiry_date: formData.get('expiry_date') as string || undefined,
  }

  const parsed = productSchema.safeParse(rawData)

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const { error } = await supabase
    .from('products')
    .update(parsed.data)
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/store/products')
  return { success: true }
}

export async function deleteProduct(id: string) {
  const supabase = await createClient()

  const { data: product } = await supabase
    .from('products')
    .select('store_id')
    .eq('id', id)
    .single()

  if (!product) return { error: 'Product not found' }

  await requireStoreAccess(product.store_id)

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/store/products')
  return { success: true }
}

export async function getLowStockProducts(storeId: string) {
  await requireStoreAccess(storeId)
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', storeId)
    .filter('quantity', 'lte', 'min_stock_level')
    .order('quantity', { ascending: true })

  if (error) throw error
  return data
}
