import { requireAdmin, getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getProducts } from '@/lib/actions/products'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils/format'
import { createClient } from '@/lib/supabase/server'

export default async function ProductsPage() {
  await requireAdmin()
  const user = await getCurrentUser()

  if (!user || !user.store_id) {
    redirect('/login')
  }

  const products = await getProducts(user.store_id)

  const supabase = await createClient()
  const { data: store } = await supabase
    .from('stores')
    .select('currency')
    .eq('id', user.store_id)
    .single()

  const currency = store?.currency || 'USD'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="text-muted-foreground">Manage your product catalog</p>
        </div>
        <Link href="/store/products/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Products ({products.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No products yet</p>
              <Link href="/store/products/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Product
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full data-table">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-medium">Name</th>
                    <th className="text-left p-3 font-medium">SKU</th>
                    <th className="text-left p-3 font-medium">Category</th>
                    <th className="text-right p-3 font-medium">Price</th>
                    <th className="text-right p-3 font-medium">Stock</th>
                    <th className="text-right p-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const isLowStock = product.quantity <= product.min_stock_level
                    return (
                      <tr key={product.id} className="border-b hover:bg-slate-50">
                        <td className="p-3">
                          <div>
                            <p className="font-medium">{product.name}</p>
                            {product.brand && (
                              <p className="text-sm text-muted-foreground">{product.brand}</p>
                            )}
                          </div>
                        </td>
                        <td className="p-3 text-sm">{product.sku}</td>
                        <td className="p-3 text-sm">{product.category}</td>
                        <td className="p-3 text-right font-medium">
                          {formatCurrency(product.selling_price, currency)}
                        </td>
                        <td className="p-3 text-right">
                          <span className={isLowStock ? 'text-orange-600 font-semibold' : ''}>
                            {product.quantity}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          {isLowStock ? (
                            <span className="status-badge status-badge-warning">Low Stock</span>
                          ) : product.quantity === 0 ? (
                            <span className="status-badge status-badge-error">Out of Stock</span>
                          ) : (
                            <span className="status-badge status-badge-success">In Stock</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
