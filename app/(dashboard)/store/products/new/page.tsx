import { requireAdmin, getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { ProductForm } from '@/components/products/product-form'

export default async function NewProductPage() {
  await requireAdmin()
  const user = await getCurrentUser()

  if (!user || !user.store_id) {
    redirect('/login')
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Add New Product</h1>
        <p className="text-muted-foreground">Fill in the product details</p>
      </div>

      <ProductForm storeId={user.store_id} />
    </div>
  )
}
