import Link from 'next/link'
import { FilePlus2 } from 'lucide-react'
import { DeleteProductButton } from '@/components/admin/delete-product-button'
import { requireCatalogAdmin } from '@/lib/admin-auth'
import { getCatalogue } from '@/lib/catalogue'

export default async function AdminProductsPage() {
  await requireCatalogAdmin()
  const { products } = await getCatalogue(true)

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Catalogue</p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.035em] text-foreground sm:text-4xl">Products</h1>
          <p className="mt-3 text-sm text-muted-foreground">{products.length} product{products.length === 1 ? '' : 's'} · unpublished items are visible only to administrators.</p>
        </div>
        <Link href="/admin/products/new" className="inline-flex min-h-11 items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          <FilePlus2 aria-hidden="true" size={16} /> Add product
        </Link>
      </div>

      <div className="mt-8 overflow-x-auto border border-border bg-background">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead className="bg-muted/70">
            <tr className="border-b border-border text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <th scope="col" className="px-5 py-4">Product</th>
              <th scope="col" className="px-5 py-4">Category</th>
              <th scope="col" className="px-5 py-4">Availability</th>
              <th scope="col" className="px-5 py-4">Status</th>
              <th scope="col" className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((product) => (
              <tr key={product.id} className="align-middle">
                <td className="px-5 py-4">
                  <Link href={`/admin/products/${product.id}/edit`} className="text-sm font-semibold text-foreground hover:text-primary">{product.name}</Link>
                  <p className="mt-1 text-xs text-muted-foreground">/{product.slug}</p>
                </td>
                <td className="px-5 py-4 text-sm text-muted-foreground">
                  {product.categories.length ? product.categories.map((category) => category.name).join(', ') : 'Unassigned'}
                </td>
                <td className="px-5 py-4 text-sm text-muted-foreground">{product.availability_status.replaceAll('_', ' ')}</td>
                <td className="px-5 py-4">
                  <span className={`border px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.1em] ${product.is_published ? 'border-green-800/20 bg-green-50 text-green-800' : 'border-border bg-muted text-muted-foreground'}`}>
                    {product.is_published ? 'Published' : 'Draft'}
                  </span>
                  {product.is_featured ? <span className="ml-2 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-primary">Featured</span> : null}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <Link href={`/admin/products/${product.id}/edit`} className="min-h-9 border border-border px-3 py-2 text-xs font-semibold text-foreground hover:border-foreground/50">Edit</Link>
                    <DeleteProductButton id={product.id} name={product.name} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!products.length ? <p className="px-5 py-12 text-center text-sm text-muted-foreground">No products yet. Add your first catalogue item.</p> : null}
      </div>
    </div>
  )
}
