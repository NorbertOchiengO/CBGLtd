import Link from 'next/link'
import { SiteFooter } from '@/components/marketing/site-footer'
import { SiteHeader } from '@/components/marketing/site-header'

export default function ProductNotFound() {
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-[55vh] place-items-center bg-background px-5 py-16">
        <div className="max-w-lg text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Product not found</p>
          <h1 className="mt-4 text-3xl font-medium tracking-[-0.035em] text-foreground">This product isn&apos;t available in the catalogue.</h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">It may have been unpublished or the address may be incorrect.</p>
          <Link href="/products" className="mt-7 inline-flex min-h-11 items-center bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Return to products</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
