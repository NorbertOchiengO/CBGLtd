import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function requireCatalogAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/admin/login')

  const { data: membership, error } = await supabase
    .from('catalog_admins')
    .select('user_id,role,is_active,created_at')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error || !membership || !membership.is_active) {
    redirect('/admin/login?reason=access')
  }

  return { supabase, user, membership }
}
