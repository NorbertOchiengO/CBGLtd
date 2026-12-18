import type { Metadata } from 'next'
import { updateEnquiryStatusAction } from '@/app/actions/admin'
import { requireCatalogAdmin } from '@/lib/admin-auth'

export const metadata: Metadata = { title: 'Product Enquiries | CBG Admin', robots: { index: false, follow: false } }

export default async function AdminEnquiriesPage() {
  const { supabase } = await requireCatalogAdmin()
  const { data: enquiries, error } = await supabase
    .from('enquiries')
    .select('id,customer_name,company_name,email,phone,product_id,quantity,message,status,created_at')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw new Error('Could not load customer enquiries.')

  const productIds = Array.from(new Set((enquiries ?? []).flatMap((enquiry) => enquiry.product_id ? [enquiry.product_id] : [])))
  const productResult = productIds.length
    ? await supabase.from('products').select('id,name').in('id', productIds)
    : { data: [], error: null }
  if (productResult.error) throw new Error('Could not load enquiry product names.')
  const productNames = new Map((productResult.data ?? []).map((product) => [product.id, product.name]))

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Lead management</p>
      <h1 className="mt-3 text-3xl font-medium tracking-[-0.035em] text-foreground sm:text-4xl">Product enquiries</h1>
      <p className="mt-3 text-sm text-muted-foreground">Latest {enquiries?.length ?? 0} enquiries. Only authorized catalogue administrators can view these customer details.</p>
      <div className="mt-8 flex flex-col gap-4">
        {enquiries?.length ? enquiries.map((enquiry) => (
          <article key={enquiry.id} className="border border-border bg-background p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">{productNames.get(enquiry.product_id ?? '') ?? 'General enquiry'}</p>
                <h2 className="mt-2 text-lg font-medium text-foreground">{enquiry.customer_name}</h2>
                {enquiry.company_name ? <p className="mt-1 text-sm text-muted-foreground">{enquiry.company_name}</p> : null}
              </div>
              <form action={updateEnquiryStatusAction} className="flex items-center gap-2">
                <input type="hidden" name="id" value={enquiry.id} />
                <label htmlFor={`status-${enquiry.id}`} className="sr-only">Enquiry status for {enquiry.customer_name}</label>
                <select id={`status-${enquiry.id}`} name="status" defaultValue={enquiry.status} className="min-h-10 border border-border bg-background px-3 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15">
                  <option value="new">New</option>
                  <option value="in_progress">In progress</option>
                  <option value="closed">Closed</option>
                </select>
                <button type="submit" className="min-h-10 border border-border px-3 text-xs font-semibold text-foreground hover:border-foreground/50">Update</button>
              </form>
            </div>
            <div className="mt-5 grid gap-2 border-y border-border py-4 text-sm sm:grid-cols-2">
              <a href={`mailto:${enquiry.email}`} className="font-medium text-foreground hover:text-primary">{enquiry.email}</a>
              <a href={`tel:${enquiry.phone}`} className="font-medium text-foreground hover:text-primary">{enquiry.phone}</a>
              {enquiry.quantity ? <p className="text-muted-foreground">Estimated quantity: {enquiry.quantity}</p> : null}
              <p className="text-xs text-muted-foreground">Received {new Date(enquiry.created_at).toLocaleString()}</p>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-6 text-foreground/80">{enquiry.message}</p>
          </article>
        )) : (
          <div className="border border-dashed border-border bg-background px-5 py-14 text-center">
            <h2 className="text-lg font-medium text-foreground">No enquiries yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">New customer quotation requests will appear here.</p>
          </div>
        )}
      </div>
    </div>
  )
}
