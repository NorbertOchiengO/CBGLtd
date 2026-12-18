import { createHmac } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { createClient } from '@/lib/supabase/server'
import { enquirySchema } from '@/lib/enquiry-schema'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const fetchSite = request.headers.get('sec-fetch-site')
  if (fetchSite === 'cross-site') {
    return NextResponse.json({ error: 'This request could not be accepted.' }, { status: 403 })
  }

  const contentLength = Number(request.headers.get('content-length') ?? 0)
  if (contentLength > 32_000) {
    return NextResponse.json({ error: 'The submitted form is too large.' }, { status: 413 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'The submitted form could not be read.' }, { status: 400 })
  }

  if (String(formData.get('website') ?? '').trim()) {
    return NextResponse.json({ ok: true }, { status: 202 })
  }

  const input = Object.fromEntries(formData.entries())
  const parsed = enquirySchema.safeParse(input)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please check the required fields and try again.' }, { status: 400 })
  }

  const ipAddress =
    request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  const keyHash = createHmac('sha256', process.env.SUPABASE_JWT_SECRET!)
    .update(ipAddress)
    .digest('hex')

  try {
    const serviceClient = createServiceClient()
    const { data: allowed, error: rateLimitError } = await serviceClient.rpc('cbg_allow_enquiry', {
      p_key_hash: keyHash,
    })

    if (rateLimitError || allowed === null) {
      return NextResponse.json({ error: 'The enquiry service is temporarily unavailable.' }, { status: 503 })
    }
    if (!allowed) {
      return NextResponse.json({ error: 'Too many enquiries were sent. Please try again later.' }, { status: 429 })
    }

    const supabase = await createClient()
    const { error } = await supabase.from('enquiries').insert({
      customer_name: parsed.data.customer_name,
      company_name: parsed.data.company_name?.trim() || null,
      email: parsed.data.email,
      phone: parsed.data.phone,
      product_id: parsed.data.product_id || null,
      quantity: parsed.data.quantity?.trim() || null,
      message: parsed.data.message,
    })

    if (error) {
      return NextResponse.json({ error: 'We could not save your enquiry. Please try again.' }, { status: 400 })
    }

    return NextResponse.json({ ok: true }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'The enquiry service is temporarily unavailable.' }, { status: 503 })
  }
}
