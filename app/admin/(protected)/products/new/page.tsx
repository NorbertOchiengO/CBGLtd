import type { Metadata } from 'next'
import Link from 'next/link'
import { ProductForm } from '@/components/admin/product-form'
import { requireCatalogAdmin } from '@/lib/admin-auth'

export const metadata: Metadata = { title: 'Add Product | CBG Admin', robots: { index: false, follow: false } }

export default async function NewProductPage() {
  const { supabase } = await requireCatalogAdmin()
  const { data: categories, error } = await supabase
    .from('categories')
    .select('id,name,slug,description,image_url,is_active,created_at,updated_at')
    .order('name')
  if (error) throw new Error('Could not load product categories.')

  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted-foreground">
        <ol className="flex items-center gap-2"><li><Link href="/admin" className="hover:text-foreground">Dashboard</Link></li><li aria-hidden="true">/</li><li><Link href="/admin/products" className="hover:text-foreground">Products</Link></li><li aria-hidden="true">/</li><li aria-current="page" className="text-foreground">New</li></ol>
      </nav>
      <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Catalogue editor</p>
      <h1 className="mt-3 text-3xl font-medium tracking-[-0.035em] text-foreground sm:text-4xl">Add a product</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Add only client-confirmed details. New products are saved as drafts unless you choose to publish them.</p>
      <div className="mt-8"><ProductForm categories={categories ?? []} /></div>
    </div>
  )
}
