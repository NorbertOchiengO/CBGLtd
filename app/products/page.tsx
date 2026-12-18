import type { Metadata } from 'next'
import Link from 'next/link'
import { CatalogueExplorer } from '@/components/products/catalogue-explorer'
import { SiteFooter } from '@/components/marketing/site-footer'
import { SiteHeader } from '@/components/marketing/site-header'
import { getCatalogue } from '@/lib/catalogue'

export const metadata: Metadata = {
  title: 'Our Products | CBG Industries',
  description:
    'Explore the illustrative CBG Industries catalogue of industrial and commercial materials.',
}

type ProductsPageProps = {
  searchParams: Promise<{ category?: string }>
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams
  const { products, categories } = await getCatalogue()

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-background">
        <section className="border-b border-border bg-[#f2f2f0] px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20">
          <div className="mx-auto max-w-[1440px]">
            <nav aria-label="Breadcrumb" className="mb-8 text-xs font-medium text-muted-foreground">
              <ol className="flex items-center gap-2">
                <li><Link href="/" className="hover:text-foreground">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-foreground">Products</li>
              </ol>
            </nav>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">CBG Industries Ltd · Catalogue</p>
            <h1 className="mt-4 text-4xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">Our Products</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              CBG Industries distributes industrial and commercial materials. Browse the demonstration catalogue below and contact the team about product requirements.
            </p>
          </div>
        </section>
        <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
          <div className="mx-auto max-w-[1440px]">
            <CatalogueExplorer
              products={products}
              categories={categories}
              initialCategory={params.category}
            />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
