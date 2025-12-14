import { requireAdmin, getCurrentUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, DollarSign, ShoppingCart, AlertTriangle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils/format'

export default async function StoreDashboard() {
  await requireAdmin()
  const user = await getCurrentUser()

  if (!user || !user.store_id) {
    redirect('/login')
  }

  const supabase = await createClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [
    { data: products },
    { data: todaySales },
    { count: todayTransactions },
    { data: lowStockProducts },
  ] = await Promise.all([
    supabase
      .from('products')
      .select('*')
      .eq('store_id', user.store_id),

    supabase
      .from('sales')
      .select('total_amount')
      .eq('store_id', user.store_id)
      .gte('created_at', today.toISOString()),

    supabase
      .from('sales')
      .select('*', { count: 'exact', head: true })
      .eq('store_id', user.store_id)
      .gte('created_at', today.toISOString()),

    supabase
      .from('products')
      .select('*')
      .eq('store_id', user.store_id)
      .lte('quantity', 10)
      .order('quantity', { ascending: true })
      .limit(5),
  ])

  const totalProducts = products?.length || 0
  const todaysSalesAmount = todaySales?.reduce((sum, sale) => sum + sale.total_amount, 0) || 0
  const lowStockCount = products?.filter(p => p.quantity <= p.min_stock_level).length || 0

  const { data: store } = await supabase
    .from('stores')
    .select('currency')
    .eq('id', user.store_id)
    .single()

  const currency = store?.currency || 'USD'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Store Dashboard</h1>
        <p className="text-muted-foreground">Overview of your store performance</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="dashboard-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Today&apos;s Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(todaysSalesAmount, currency)}</div>
            <p className="text-xs text-muted-foreground">
              {todayTransactions} transactions
            </p>
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
            <p className="text-xs text-muted-foreground">In inventory</p>
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockCount}</div>
            <p className="text-xs text-muted-foreground">Need restocking</p>
          </CardContent>
        </Card>

        <Card className="dashboard-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayTransactions}</div>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>
      </div>

      {lowStockProducts && lowStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Low Stock Alert</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-orange-600">{product.quantity} left</p>
                    <p className="text-xs text-muted-foreground">Min: {product.min_stock_level}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
