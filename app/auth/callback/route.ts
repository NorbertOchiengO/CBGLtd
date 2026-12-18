import { NextResponse, type NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const loginUrl = new URL('/admin/login', request.nextUrl.origin)
  const code = request.nextUrl.searchParams.get('code')
  if (!code) {
    loginUrl.searchParams.set('reason', 'setup')
    return NextResponse.redirect(loginUrl)
  }

  const supabase = await createClient()
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
  if (exchangeError) {
    loginUrl.searchParams.set('reason', 'setup')
    return NextResponse.redirect(loginUrl)
  }

  const { data: { user } } = await supabase.auth.getUser()
  const allowedEmail = process.env.CBG_BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase()
  if (!user || !user.email_confirmed_at || !allowedEmail || user.email?.toLowerCase() !== allowedEmail) {
    loginUrl.searchParams.set('reason', 'setup')
    return NextResponse.redirect(loginUrl)
  }

  try {
    const serviceClient = createServiceClient()
    const { count, error: countError } = await serviceClient
      .from('catalog_admins')
      .select('user_id', { count: 'exact', head: true })
    if (countError) throw new Error('Unable to verify initial admin status.')

    if ((count ?? 0) === 0) {
      const { error } = await serviceClient.from('catalog_admins').insert({ user_id: user.id, role: 'admin' })
      if (error) throw new Error('Unable to grant initial admin role.')
    }

    const { data: membership } = await supabase
      .from('catalog_admins')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()
    if (membership) return NextResponse.redirect(new URL('/admin', request.nextUrl.origin))
  } catch {
    loginUrl.searchParams.set('reason', 'setup')
    return NextResponse.redirect(loginUrl)
  }

  loginUrl.searchParams.set('reason', 'access')
  return NextResponse.redirect(loginUrl)
}
