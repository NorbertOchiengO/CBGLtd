import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { ProductCard } from '@/components/products/product-card'
import type { CatalogueProduct } from '@/lib/catalogue'
import type { Tables } from '@/types/database'
import { potentialApplications } from '@/lib/data/catalogue-preview'

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      <h2 className="mt-4 text-balance text-3xl font-medium leading-tight tracking-[-0.035em] text-foreground sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">{description}</p>
      ) : null}
    </div>
  )
}

export function CategorySection({ categories }: { categories: Tables<'categories'>[] }) {
  return (
    <section id="products" className="scroll-mt-24 bg-background px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Explore the catalogue"
            title="Materials for the work ahead."
            description="Browse proposed product groups from the initial project brief. Final category names, product assignments and imagery require CBG review."
          />
          <p className="max-w-xs border-l-2 border-primary pl-4 text-xs leading-5 text-muted-foreground">
            Category artwork is illustrative and does not represent confirmed stock or product specifications.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/products?category=${encodeURIComponent(category.slug)}`}
              className="group relative isolate min-h-[270px] overflow-hidden bg-[#242624] sm:min-h-[310px]"
            >
              <Image
                src={category.image_url ?? '/placeholder.svg'}
                alt={`${category.name} illustrative category image`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="-z-20 object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/20 to-black/5" />
              <span className="absolute left-5 top-5 text-xs font-semibold tracking-[0.16em] text-white/65">
                0{index + 1}
              </span>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div>
                  <h3 className="text-xl font-medium tracking-[-0.02em] text-white sm:text-2xl">{category.name}</h3>
                  <p className="mt-2 text-xs text-white/65">{category.description}</p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center border border-white/45 text-white transition-colors group-hover:border-primary group-hover:bg-primary">
                  <ArrowUpRight aria-hidden="true" size={17} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export function AboutSection() {
  return (
    <section id="about" className="scroll-mt-24 bg-[#f2f2f0] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 lg:grid-cols-[1fr_0.95fr] lg:gap-20">
        <div className="relative min-h-[360px] overflow-hidden bg-[#d6d6d1] sm:min-h-[480px]">
          <Image
            src="/images/materials-warehouse.png"
            alt="Industrial materials arranged in a clean distribution warehouse"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute bottom-0 left-0 max-w-[250px] bg-primary p-5 text-white sm:max-w-[285px] sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">Company profile</p>
            <p className="mt-3 text-lg font-medium leading-snug">Further details will be added after CBG review.</p>
          </div>
        </div>

        <div className="lg:py-8">
          <SectionHeading eyebrow="About CBG Industries" title="Your partner in industrial material supply." />
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground">
            CBG Industries Ltd is a distributor and wholesaler of industrial and commercial materials. This project is creating a clear place to explore the proposed catalogue and make product enquiries.
          </p>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
            Official company history, capabilities, service commitments and contact information are not yet confirmed and will be added with client-approved content.
          </p>
          <Link
            href="/contact"
            className="mt-8 inline-flex min-h-12 items-center gap-3 border-b border-foreground/25 pb-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            Learn more about CBG
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}

export function ValuesSection() {
  const values = [
    ['01', 'Product sourcing', 'Potential value theme · confirm with CBG'],
    ['02', 'Reliable supply', 'Potential value theme · confirm with CBG'],
    ['03', 'Customer-focused service', 'Potential value theme · confirm with CBG'],
  ]

  return (
    <section className="bg-[#171817] px-5 py-20 text-white sm:px-8 sm:py-24 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f07470]">Why CBG</p>
            <h2 className="mt-4 text-balance text-3xl font-medium leading-tight tracking-[-0.035em] sm:text-4xl lg:text-5xl">
              The right materials start with a conversation.
            </h2>
          </div>
          <p className="max-w-sm border-l-2 border-primary pl-4 text-xs leading-5 text-white/55">
            Potential value propositions shown as working content only. CBG must confirm these before publication as company commitments.
          </p>
        </div>

        <div className="mt-12 grid gap-0 border-y border-white/15 md:grid-cols-3">
          {values.map(([number, title, note]) => (
            <article key={number} className="border-b border-white/15 py-7 md:border-b-0 md:px-7 md:py-9 md:first:pl-0 md:last:pr-0 md:not-last:border-r">
              <p className="text-xs font-semibold tracking-[0.18em] text-white/40">{number}</p>
              <h3 className="mt-7 text-xl font-medium tracking-[-0.02em] sm:text-2xl">{title}</h3>
              <p className="mt-3 text-sm text-white/50">{note}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FeaturedProductsSection({ products }: { products: CatalogueProduct[] }) {
  const featuredProducts = products.filter((product) => product.is_featured).slice(0, 4)

  return (
    <section id="featured" className="scroll-mt-24 bg-background px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Featured catalogue preview"
            title="A first look at the range."
            description="These sample cards are based on names in the initial brief. They are illustrative placeholders—not a live catalogue or confirmation of current inventory."
          />
          <span className="inline-flex w-fit items-center gap-2 border border-border px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Illustrative preview
          </span>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}

export function ApplicationsSection() {
  return (
    <section className="border-y border-border bg-[#f7f7f5] px-5 py-16 sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Potential applications</p>
          <h2 className="mt-4 max-w-md text-balance text-3xl font-medium leading-tight tracking-[-0.035em] text-foreground sm:text-4xl">
            Materials across a range of uses.
          </h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Application areas are examples inferred from the proposed product list and require confirmation before being presented as industries served.
          </p>
        </div>
        <ul className="grid grid-cols-1 gap-0 border-y border-border sm:grid-cols-2">
          {potentialApplications.map((application, index) => (
            <li key={application} className="flex min-h-[68px] items-center gap-4 border-b border-border px-1 py-4 text-sm font-medium text-foreground last:border-b-0 sm:odd:border-r sm:odd:pr-5 sm:even:pl-5 sm:nth-last-2:border-b-0">
              <span className="text-[0.65rem] font-semibold tracking-[0.15em] text-primary">0{index + 1}</span>
              {application}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function QuoteSection() {
  return (
    <section className="bg-background px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[1440px]">
        <div className="relative isolate overflow-hidden bg-primary px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-16 lg:py-20">
          <div aria-hidden="true" className="absolute -right-10 -top-20 -z-10 size-72 rounded-full border border-white/15 sm:right-10 sm:size-96" />
          <div aria-hidden="true" className="absolute -right-2 -top-12 -z-10 size-56 rounded-full border border-white/15 sm:right-18 sm:size-72" />
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Product enquiries</p>
            <h2 className="mt-4 text-balance text-3xl font-medium leading-tight tracking-[-0.035em] sm:text-4xl lg:text-5xl">
              Looking for the right materials for your business?
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
              Share what you are looking for using the enquiry form. Requests are saved for CBG Industries to review; no payment or order is placed.
            </p>
            <Link
              href="/contact"
              className="mt-8 inline-flex min-h-12 items-center gap-3 bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Talk to our team
              <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
