'use client'

import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import type { CatalogueProduct } from '@/lib/catalogue'
import type { Tables } from '@/types/database'
import { ProductCard } from './product-card'

export function CatalogueExplorer({
  products,
  categories,
  initialCategory,
}: {
  products: CatalogueProduct[]
  categories: Tables<'categories'>[]
  initialCategory?: string
}) {
  const [search, setSearch] = useState('')
  const [categorySlug, setCategorySlug] = useState(initialCategory ?? '')

  const filteredProducts = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase()
    return products.filter((product) => {
      const matchesCategory =
        !categorySlug || product.categories.some((category) => category.slug === categorySlug)
      const searchableText = [
        product.name,
        product.short_description,
        product.description,
        ...product.categories.map((category) => category.name),
      ]
        .join(' ')
        .toLocaleLowerCase()
      return matchesCategory && (!needle || searchableText.includes(needle))
    })
  }, [categorySlug, products, search])

  function clearFilters() {
    setSearch('')
    setCategorySlug('')
  }

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="max-w-2xl">
          <label htmlFor="product-search" className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
            Search products
          </label>
          <div className="flex min-h-14 items-center gap-3 border border-border bg-background px-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
            <Search aria-hidden="true" className="shrink-0 text-muted-foreground" size={18} />
            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search names, descriptions, or categories"
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="flex size-9 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
              >
                <X aria-hidden="true" size={16} />
              </button>
            ) : null}
          </div>
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite" aria-atomic="true">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
        </p>
      </div>

      <div className="mt-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Filter by category</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Product categories">
          <button
            type="button"
            aria-pressed={!categorySlug}
            onClick={() => setCategorySlug('')}
            className={`min-h-10 border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${!categorySlug ? 'border-foreground bg-foreground text-background' : 'border-border bg-background text-foreground hover:border-foreground/50'}`}
          >
            All categories
          </button>
          {categories.map((category) => {
            const isActive = categorySlug === category.slug
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setCategorySlug(isActive ? '' : category.slug)}
                className={`min-h-10 border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${isActive ? 'border-foreground bg-foreground text-background' : 'border-border bg-background text-foreground hover:border-foreground/50'}`}
              >
                {category.name}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-y border-border py-4">
        <p className="text-xs leading-5 text-muted-foreground">
          Product names come from the initial project brief. Images and descriptions are illustrative; stock, specifications, and category assignments require CBG confirmation.
        </p>
        {search || categorySlug ? (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Clear filters
            <X aria-hidden="true" size={15} />
          </button>
        ) : null}
      </div>

      {filteredProducts.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="mt-8 border border-dashed border-border bg-muted/40 px-6 py-14 text-center">
          <h2 className="text-xl font-medium text-foreground">No products found</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Try a different search term or clear your category filters to see all catalogue items.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 inline-flex min-h-11 items-center justify-center bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Clear search and filters
          </button>
        </div>
      )}
    </div>
  )
}
