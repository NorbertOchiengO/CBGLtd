import type { Metadata } from 'next'
import { CategoryForm } from '@/components/admin/category-form'
import { DeleteCategoryButton } from '@/components/admin/delete-category-button'
import { requireCatalogAdmin } from '@/lib/admin-auth'

export const metadata: Metadata = { title: 'Manage Categories | CBG Admin', robots: { index: false, follow: false } }

export default async function AdminCategoriesPage() {
  const { supabase } = await requireCatalogAdmin()
  const [categoriesResult, assignmentsResult] = await Promise.all([
    supabase.from('categories').select('id,name,slug,description,image_url,is_active,created_at,updated_at').order('name'),
    supabase.from('product_categories').select('category_id'),
  ])
  if (categoriesResult.error || assignmentsResult.error) throw new Error('Could not load catalogue categories.')

  const assignmentsCount = new Map<string, number>()
  for (const assignment of assignmentsResult.data) {
    assignmentsCount.set(assignment.category_id, (assignmentsCount.get(assignment.category_id) ?? 0) + 1)
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Catalogue organization</p>
      <h1 className="mt-3 text-3xl font-medium tracking-[-0.035em] text-foreground sm:text-4xl">Categories</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Create and maintain proposed category names, descriptions, and images. Categories may be assigned to multiple products.</p>

      <section className="mt-8 border border-border bg-background p-5 sm:p-7" aria-labelledby="new-category-title">
        <h2 id="new-category-title" className="text-lg font-medium text-foreground">Add a category</h2>
        <div className="mt-5"><CategoryForm /></div>
      </section>

      <section className="mt-10" aria-labelledby="existing-categories-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="existing-categories-title" className="text-xl font-medium text-foreground">Existing categories</h2>
          <p className="text-xs text-muted-foreground">{categoriesResult.data.length} categories</p>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          {categoriesResult.data.map((category) => {
            const productCount = assignmentsCount.get(category.id) ?? 0
            return (
              <details key={category.id} className="border border-border bg-background">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-sm font-semibold text-foreground">{category.name}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">/{category.slug} · {productCount} assigned products</span>
                  </span>
                  <span className={`border px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.1em] ${category.is_active ? 'border-green-800/20 bg-green-50 text-green-800' : 'border-border bg-muted text-muted-foreground'}`}>
                    {category.is_active ? 'Active' : 'Inactive'}
                  </span>
                </summary>
                <div className="border-t border-border p-5 sm:p-7">
                  <CategoryForm category={category} />
                  <div className="mt-5 flex justify-end border-t border-border pt-5">
                    <DeleteCategoryButton id={category.id} name={category.name} isUsed={productCount > 0} />
                  </div>
                  {productCount ? <p className="mt-2 text-right text-xs text-muted-foreground">This category is assigned to products and cannot be deleted until it is unused.</p> : null}
                </div>
              </details>
            )
          })}
        </div>
      </section>
    </div>
  )
}
