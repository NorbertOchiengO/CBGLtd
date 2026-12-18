import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductForm } from '@/components/admin/product-form'
import { requireCatalogAdmin } from '@/lib/admin-auth'

export const metadata: Metadata = { title: 'Edit Product | CBG Admin', robots: { index: false, follow: false } }

type EditProductPageProps = { params: Promise<{ id: string }> }

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params
  const { supabase } = await requireCatalogAdmin()
  const [productResult, assignmentsResult, categoriesResult] = await Promise.all([
    supabase.from('products').select('id,name,slug,short_description,description,images,specifications,availability_status,is_featured,is_published,created_at,updated_at').eq('id', id).maybeSingle(),
    supabase.from('product_categories').select('category_id').eq('product_id', id),
    supabase.from('categories').select('id,name,slug,description,image_url,is_active,created_at,updated_at').order('name'),
  ])

  if (productResult.error || !productResult.data) notFound()
  if (assignmentsResult.error || categoriesResult.error) throw new Error('Could not load product categories.')

  return (
    <div>
      <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted-foreground">
        <ol className="flex items-center gap-2"><li><Link href="/admin" className="hover:text-foreground">Dashboard</Link></li><li aria-hidden="true">/</li><li><Link href="/admin/products" className="hover:text-foreground">Products</Link></li><li aria-hidden="true">/</li><li aria-current="page" className="text-foreground">Edit</li></ol>
      </nav>
      <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Catalogue editor</p>
      <h1 className="mt-3 text-3xl font-medium tracking-[-0.035em] text-foreground sm:text-4xl">Edit {productResult.data.name}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Update product details, images, category assignments, or publication status.</p>
      <div className="mt-8">
        <ProductForm
          product={productResult.data}
          categoryIds={(assignmentsResult.data ?? []).map((assignment) => assignment.category_id)}
          categories={categoriesResult.data ?? []}
        />
      </div>
    </div>
  )
}
