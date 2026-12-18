import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { CatalogueProduct } from '@/lib/catalogue'

export function ProductCard({ product }: { product: CatalogueProduct }) {
  const image = product.images[0] ?? '/placeholder.svg'
  const category = product.categories[0]

  return (
    <article className="group flex h-full flex-col border border-border bg-background transition-shadow hover:shadow-lg hover:shadow-black/5">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        aria-label={`View ${product.name} details`}
      >
        <Image
          src={image}
          alt={`${product.name} — illustrative product image`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 bg-white/90 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-foreground">
          Illustrative
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {category?.name ?? 'Category to be confirmed'}
        </p>
        <h2 className="mt-2 text-xl font-medium tracking-[-0.02em] text-foreground">
          <Link href={`/products/${product.slug}`} className="hover:text-primary">
            {product.name}
          </Link>
        </h2>
        <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
          {product.short_description}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-4">
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-foreground hover:text-primary"
          >
            View details
            <ArrowRight aria-hidden="true" size={15} />
          </Link>
          <Link
            href={`/contact?product=${encodeURIComponent(product.slug)}`}
            className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-primary hover:text-primary/80"
          >
            Request enquiry
            <ArrowUpRight aria-hidden="true" size={15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
