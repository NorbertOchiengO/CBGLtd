import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/service'
import type { Database } from '@/types/database'

export const runtime = 'nodejs'

const bootstrapSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
})

export async function POST(request: NextRequest) {
  const allowedEmail = process.env.CBG_BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase()
  if (!allowedEmail) {
    return NextResponse.json({ error: 'One-time administrator setup is not configured.' }, { status: 503 })
  }

  const body = await request.json().catch(() => null)
  const parsed = bootstrapSchema.safeParse(body)
  if (!parsed.success || parsed.data.email.toLowerCase() !== allowedEmail) {
    return NextResponse.json({ error: 'The one-time administrator setup could not be started.' }, { status: 400 })
  }

  try {
    const serviceClient = createServiceClient()
    const { count, error: countError } = await serviceClient
      .from('catalog_admins')
      .select('user_id', { count: 'exact', head: true })
    if (countError) return NextResponse.json({ error: 'The setup service is temporarily unavailable.' }, { status: 503 })
    if ((count ?? 0) > 0) return NextResponse.json({ error: 'First administrator setup is already complete.' }, { status: 409 })

    const authClient = createSupabaseClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } },
    )
    const { error } = await authClient.auth.signUp({
      email: allowedEmail,
      password: parsed.data.password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
          `${request.nextUrl.origin}/auth/callback`,
      },
    })

    if (error) {
      return NextResponse.json({ error: 'The one-time administrator setup could not be started.' }, { status: 400 })
    }

    return NextResponse.json({ ok: true }, { status: 202 })
  } catch {
    return NextResponse.json({ error: 'The setup service is temporarily unavailable.' }, { status: 503 })
  }
}
