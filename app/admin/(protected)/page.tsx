import Link from 'next/link'
import { ArrowRight, Boxes, FilePlus2, FolderOpen, MessageSquareText } from 'lucide-react'
import { requireCatalogAdmin } from '@/lib/admin-auth'

export default async function AdminDashboardPage() {
  const { supabase } = await requireCatalogAdmin()
  const [total, published, drafts, categories, recent] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('products').select('id', { count: 'exact', head: true }).eq('is_published', true),
    supabase.from('products').select('id', { count: 'exact', head: true }).eq('is_published', false),
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('products').select('id,name,slug,is_published,updated_at').order('updated_at', { ascending: false }).limit(5),
  ])

  const stats = [
    { label: 'Total products', value: total.count ?? 0, icon: Boxes },
    { label: 'Published', value: published.count ?? 0, icon: ArrowRight },
    { label: 'Drafts', value: drafts.count ?? 0, icon: FilePlus2 },
    { label: 'Categories', value: categories.count ?? 0, icon: FolderOpen },
  ]

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Catalogue management</p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.035em] text-foreground sm:text-4xl">Dashboard</h1>
          <p className="mt-3 text-sm text-muted-foreground">Manage products, categories, and incoming enquiries.</p>
        </div>
        <Link href="/admin/products/new" className="inline-flex min-h-11 items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          <FilePlus2 aria-hidden="true" size={16} /> Add product
        </Link>
      </div>

      <section aria-label="Catalogue summary" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <article key={label} className="border border-border bg-background p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
              <Icon aria-hidden="true" size={18} className="text-primary" />
            </div>
            <p className="mt-5 text-3xl font-medium tabular-nums text-foreground">{value}</p>
          </article>
        ))}
      </section>

      <section className="mt-8 border border-border bg-background">
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-lg font-medium text-foreground">Recently updated</h2>
            <p className="mt-1 text-xs text-muted-foreground">Latest catalogue changes</p>
          </div>
          <Link href="/admin/products" className="text-xs font-semibold text-primary hover:underline">View all products</Link>
        </div>
        {recent.data?.length ? (
          <ul className="divide-y divide-border">
            {recent.data.map((product) => (
              <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <Link href={`/admin/products/${product.id}/edit`} className="text-sm font-medium text-foreground hover:text-primary">{product.name}</Link>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(product.updated_at).toLocaleDateString()}</p>
                </div>
                <span className={`border px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.1em] ${product.is_published ? 'border-green-800/20 bg-green-50 text-green-800' : 'border-border bg-muted text-muted-foreground'}`}>
                  {product.is_published ? 'Published' : 'Draft'}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-5 py-10 text-center text-sm text-muted-foreground">No product updates yet.</div>
        )}
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link href="/admin/categories" className="flex min-h-24 items-center justify-between gap-4 border border-border bg-background p-5 hover:border-foreground/40">
          <span><span className="block text-sm font-medium text-foreground">Manage categories</span><span className="mt-1 block text-xs text-muted-foreground">Edit category names and descriptions</span></span>
          <FolderOpen aria-hidden="true" size={18} className="text-primary" />
        </Link>
        <Link href="/admin/enquiries" className="flex min-h-24 items-center justify-between gap-4 border border-border bg-background p-5 hover:border-foreground/40">
          <span><span className="block text-sm font-medium text-foreground">Review enquiries</span><span className="mt-1 block text-xs text-muted-foreground">View and update incoming requests</span></span>
          <MessageSquareText aria-hidden="true" size={18} className="text-primary" />
        </Link>
      </div>
    </div>
  )
}
