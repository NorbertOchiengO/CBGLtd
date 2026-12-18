import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { notFound } from 'next/navigation'
import { ProductCard } from '@/components/products/product-card'
import { ProductGallery } from '@/components/products/product-gallery'
import { SiteFooter } from '@/components/marketing/site-footer'
import { SiteHeader } from '@/components/marketing/site-header'
import { getCatalogue, getProductBySlug } from '@/lib/catalogue'
import type { Json } from '@/types/database'

type ProductPageProps = {
  params: Promise<{ slug: string }>
}

function isJsonRecord(value: Json): value is { [key: string]: Json | undefined } {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function displaySpecification(value: Json | undefined) {
  if (value === undefined || value === null) return ''
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  return {
    title: product ? `${product.name} | CBG Industries` : 'Product | CBG Industries',
    description: product?.short_description || 'Explore a product in the CBG Industries catalogue.',
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params
  const catalogue = await getCatalogue()
  const product = catalogue.products.find((candidate) => candidate.slug === slug)
  if (!product) notFound()

  const relatedProducts = catalogue.products
    .filter(
      (candidate) =>
        candidate.id !== product.id &&
        candidate.categories.some((category) =>
          product.categories.some((productCategory) => productCategory.id === category.id),
        ),
    )
    .slice(0, 3)
  const specifications = isJsonRecord(product.specifications)
    ? Object.entries(product.specifications).filter(([, value]) => value !== undefined && value !== null && value !== '')
    : []
  const availabilityLabels: Record<string, string> = {
    available: 'Availability confirmed: Available',
    limited: 'Availability confirmed: Limited',
    unavailable: 'Availability confirmed: Unavailable',
  }

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
          <nav aria-label="Breadcrumb" className="mb-8 text-xs font-medium text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link href="/" className="hover:text-foreground">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/products" className="hover:text-foreground">Products</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-foreground">{product.name}</li>
            </ol>
          </nav>
          <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <ProductGallery name={product.name} images={product.images} />
            <div className="py-1 lg:py-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Product catalogue</p>
              <h1 className="mt-4 text-4xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">{product.name}</h1>
              <p className="mt-5 text-lg leading-7 text-muted-foreground">{product.short_description}</p>

              <div className="mt-8 flex flex-wrap gap-2">
                {product.categories.length ? product.categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/products?category=${encodeURIComponent(category.slug)}`}
                    className="border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary hover:text-primary"
                  >
                    {category.name}
                  </Link>
                )) : (
                  <span className="border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground">Category to be confirmed</span>
                )}
              </div>

              {availabilityLabels[product.availability_status] ? (
                <p className="mt-6 text-sm font-medium text-foreground">{availabilityLabels[product.availability_status]}</p>
              ) : null}

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={`/contact?product=${encodeURIComponent(product.slug)}`}
                  className="inline-flex min-h-13 items-center justify-center gap-3 bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Request a quote
                  <ArrowUpRight aria-hidden="true" size={16} />
                </Link>
                <Link href="/products" className="inline-flex min-h-13 items-center justify-center gap-2 border border-border px-6 text-sm font-semibold text-foreground hover:border-foreground/50">
                  <ArrowLeft aria-hidden="true" size={16} />
                  Back to catalogue
                </Link>
              </div>

              <div className="mt-10 border-t border-border pt-7">
                <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Product description</h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-foreground/80">{product.description}</p>
                <p className="mt-4 border-l-2 border-primary pl-4 text-xs leading-5 text-muted-foreground">
                  Demonstration content only. Product details, images, specifications, and availability require confirmation from CBG Industries.
                </p>
              </div>

              {specifications.length ? (
                <section className="mt-8 border-t border-border pt-7" aria-labelledby="specifications-title">
                  <h2 id="specifications-title" className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Specifications</h2>
                  <dl className="mt-4 divide-y divide-border">
                    {specifications.map(([label, value]) => (
                      <div key={label} className="flex flex-wrap justify-between gap-3 py-3 text-sm">
                        <dt className="font-medium text-foreground">{label}</dt>
                        <dd className="text-right text-muted-foreground">{displaySpecification(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ) : null}
            </div>
          </div>

          {relatedProducts.length ? (
            <section className="mt-20 border-t border-border pt-12 sm:mt-28" aria-labelledby="related-products-title">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">More to explore</p>
              <h2 id="related-products-title" className="mt-3 text-3xl font-medium tracking-[-0.035em] text-foreground">Related products</h2>
              <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {relatedProducts.map((relatedProduct) => (
                  <ProductCard key={relatedProduct.id} product={relatedProduct} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
