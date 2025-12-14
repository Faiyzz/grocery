import { requireSuperAdmin } from '@/lib/auth'
import { getStores } from '@/lib/actions/stores'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Store } from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils/format'

export default async function StoresPage() {
  await requireSuperAdmin()
  const stores = await getStores()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Stores Management</h1>
          <p className="text-muted-foreground">Manage all stores on the platform</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Store
        </Button>
      </div>

      {stores.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <Store className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No stores yet</p>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create First Store
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <Card key={store.id} className="dashboard-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Store className="h-5 w-5" />
                    {store.name}
                  </CardTitle>
                  <div className={`px-2 py-1 text-xs rounded-full ${
                    store.is_active
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {store.is_active ? 'Active' : 'Inactive'}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Owner</p>
                  <p className="font-medium">{store.owner?.name || 'Unassigned'}</p>
                  {store.owner?.email && (
                    <p className="text-xs text-muted-foreground">{store.owner.email}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Currency</p>
                    <p className="font-medium">{store.currency}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tax Rate</p>
                    <p className="font-medium">{store.tax_rate}%</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Theme</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div
                      className="w-4 h-4 rounded-full border"
                      style={{
                        backgroundColor: store.theme_color === 'blue' ? '#3b82f6' :
                          store.theme_color === 'red' ? '#ef4444' :
                          store.theme_color === 'green' ? '#22c55e' :
                          store.theme_color === 'orange' ? '#f97316' :
                          '#000000'
                      }}
                    />
                    <span className="text-sm capitalize">{store.theme_color}</span>
                  </div>
                </div>
                <div className="pt-3 border-t">
                  <p className="text-xs text-muted-foreground">
                    Created {formatDate(store.created_at)}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
