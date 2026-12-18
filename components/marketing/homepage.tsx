import { SiteFooter } from './site-footer'
import { SiteHeader } from './site-header'
import { HeroSection } from './hero-section'
import {
  AboutSection,
  ApplicationsSection,
  CategorySection,
  FeaturedProductsSection,
  QuoteSection,
  ValuesSection,
} from './home-sections'

import type { CatalogueProduct } from '@/lib/catalogue'
import type { Tables } from '@/types/database'

export function Homepage({
  categories,
  featuredProducts,
}: {
  categories: Tables<'categories'>[]
  featuredProducts: CatalogueProduct[]
}) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-[100] bg-background px-4 py-3 text-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <HeroSection />
        <CategorySection categories={categories} />
        <AboutSection />
        <ValuesSection />
        <FeaturedProductsSection products={featuredProducts} />
        <ApplicationsSection />
        <QuoteSection />
      </main>
      <SiteFooter />
    </>
  )
}
