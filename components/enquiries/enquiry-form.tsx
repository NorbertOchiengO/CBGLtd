'use client'

import { useState, type FormEvent } from 'react'
import { Check, LoaderCircle, Send } from 'lucide-react'
import { enquirySchema } from '@/lib/enquiry-schema'

type EnquiryProduct = { id: string; name: string }

type FieldErrors = Partial<Record<keyof ReturnType<typeof enquirySchema.parse>, string>>

export function EnquiryForm({
  products,
  selectedProductId,
}: {
  products: EnquiryProduct[]
  selectedProductId?: string
}) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setHasSubmitted(false)
    const form = event.currentTarget
    const formData = new FormData(form)
    const values = Object.fromEntries(formData.entries())
    const validation = enquirySchema.safeParse(values)

    if (!validation.success) {
      const nextErrors: FieldErrors = {}
      for (const issue of validation.error.issues) {
        const key = issue.path[0] as keyof FieldErrors
        if (key && !nextErrors[key]) nextErrors[key] = issue.message
      }
      setFieldErrors(nextErrors)
      setFormError('Check the highlighted fields and try again.')
      return
    }

    setFieldErrors({})
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/enquiries', { method: 'POST', body: formData })
      const result = (await response.json()) as { error?: string }
      if (!response.ok) {
        setFormError(result.error ?? 'We could not send your enquiry. Please try again.')
        return
      }
      form.reset()
      setHasSubmitted(true)
    } catch {
      setFormError('We could not connect to the enquiry service. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldClass = 'mt-2 min-h-12 w-full border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15'
  const messageClass = 'mt-2 min-h-36 w-full resize-y border border-border bg-background px-3.5 py-3 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15'

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5" aria-describedby="enquiry-form-status">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="customer_name" className="text-sm font-medium text-foreground">Full name <span aria-hidden="true" className="text-primary">*</span></label>
          <input id="customer_name" name="customer_name" autoComplete="name" required maxLength={120} aria-invalid={!!fieldErrors.customer_name} aria-describedby={fieldErrors.customer_name ? 'customer_name-error' : undefined} className={fieldClass} />
          {fieldErrors.customer_name ? <p id="customer_name-error" className="mt-1 text-xs text-primary">{fieldErrors.customer_name}</p> : null}
        </div>
        <div>
          <label htmlFor="company_name" className="text-sm font-medium text-foreground">Company name <span className="text-muted-foreground">(optional)</span></label>
          <input id="company_name" name="company_name" autoComplete="organization" maxLength={160} aria-invalid={!!fieldErrors.company_name} className={fieldClass} />
          {fieldErrors.company_name ? <p className="mt-1 text-xs text-primary">{fieldErrors.company_name}</p> : null}
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-medium text-foreground">Email address <span aria-hidden="true" className="text-primary">*</span></label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? 'email-error' : undefined} className={fieldClass} />
          {fieldErrors.email ? <p id="email-error" className="mt-1 text-xs text-primary">{fieldErrors.email}</p> : null}
        </div>
        <div>
          <label htmlFor="phone" className="text-sm font-medium text-foreground">Telephone number <span aria-hidden="true" className="text-primary">*</span></label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" required maxLength={40} aria-invalid={!!fieldErrors.phone} aria-describedby={fieldErrors.phone ? 'phone-error' : undefined} className={fieldClass} />
          {fieldErrors.phone ? <p id="phone-error" className="mt-1 text-xs text-primary">{fieldErrors.phone}</p> : null}
        </div>
      </div>

      <div>
        <label htmlFor="product_id" className="text-sm font-medium text-foreground">Product of interest</label>
        <select id="product_id" name="product_id" defaultValue={selectedProductId ?? ''} className={fieldClass}>
          <option value="">General enquiry / not sure yet</option>
          {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="quantity" className="text-sm font-medium text-foreground">Estimated quantity <span className="text-muted-foreground">(optional)</span></label>
        <input id="quantity" name="quantity" maxLength={120} placeholder="For example, 200 units or 10 rolls" aria-invalid={!!fieldErrors.quantity} className={fieldClass} />
        {fieldErrors.quantity ? <p className="mt-1 text-xs text-primary">{fieldErrors.quantity}</p> : null}
      </div>

      <div>
        <label htmlFor="message" className="text-sm font-medium text-foreground">How can we help? <span aria-hidden="true" className="text-primary">*</span></label>
        <textarea id="message" name="message" required minLength={10} maxLength={5000} aria-invalid={!!fieldErrors.message} aria-describedby={fieldErrors.message ? 'message-error' : 'message-help'} className={messageClass} placeholder="Tell us what you are looking for." />
        {fieldErrors.message ? <p id="message-error" className="mt-1 text-xs text-primary">{fieldErrors.message}</p> : <p id="message-help" className="mt-1 text-xs text-muted-foreground">Please do not include sensitive or payment information.</p>}
      </div>

      <div aria-hidden="true" className="absolute -left-[10000px] top-auto size-px overflow-hidden">
        <label htmlFor="website">Leave this field blank</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div id="enquiry-form-status" aria-live="polite" aria-atomic="true">
        {hasSubmitted ? (
          <p className="flex items-start gap-2 border border-green-700/20 bg-green-50 px-4 py-3 text-sm text-green-900">
            <Check aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
            Your enquiry has been recorded for CBG Industries to review. This form does not place an order.
          </p>
        ) : null}
        {formError ? <p role="alert" className="border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-foreground">{formError}</p> : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-13 w-fit items-center justify-center gap-3 bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {isSubmitting ? <LoaderCircle aria-hidden="true" size={16} className="animate-spin" /> : <Send aria-hidden="true" size={16} />}
        {isSubmitting ? 'Sending enquiry…' : 'Send enquiry'}
      </button>
      <p className="text-xs leading-5 text-muted-foreground">No purchase or payment is required. Product imagery and details are illustrative until confirmed by CBG.</p>
    </form>
  )
}
