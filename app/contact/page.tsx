import type { Metadata } from 'next'
import Link from 'next/link'
import { EnquiryForm } from '@/components/enquiries/enquiry-form'
import { SiteFooter } from '@/components/marketing/site-footer'
import { SiteHeader } from '@/components/marketing/site-header'
import { getCatalogue } from '@/lib/catalogue'

export const metadata: Metadata = {
  title: 'Request a Quote | CBG Industries',
  description: 'Send a product enquiry or quotation request to CBG Industries.',
}

type ContactPageProps = {
  searchParams: Promise<{ product?: string }>
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const [{ products }, params] = await Promise.all([getCatalogue(), searchParams])
  const selectedProduct = products.find((product) => product.slug === params.product)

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
                <li aria-current="page" className="text-foreground">Contact & enquiries</li>
              </ol>
            </nav>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Talk to CBG Industries</p>
            <h1 className="mt-4 text-4xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">Request a quote</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Tell us what materials you are looking for. This form sends an enquiry only—there is no cart, checkout, or online payment.
            </p>
          </div>
        </section>
        <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
            <aside className="max-w-sm">
              <h2 className="text-2xl font-medium tracking-[-0.03em] text-foreground">Share your requirements.</h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Email, telephone and WhatsApp details have not yet been confirmed. Use the secure form and CBG can follow up using the information you provide.
              </p>
              {selectedProduct ? (
                <div className="mt-7 border-l-2 border-primary pl-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Enquiring about</p>
                  <p className="mt-2 text-base font-medium text-foreground">{selectedProduct.name}</p>
                </div>
              ) : null}
            </aside>
            <div className="border border-border bg-white p-5 sm:p-8 lg:p-10">
              <EnquiryForm
                products={products.map(({ id, name }) => ({ id, name }))}
                selectedProductId={selectedProduct?.id}
              />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
