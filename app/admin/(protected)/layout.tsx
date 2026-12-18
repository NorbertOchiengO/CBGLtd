import type { ReactNode } from 'react'
import { AdminShell } from '@/components/admin/admin-shell'
import { requireCatalogAdmin } from '@/lib/admin-auth'

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const { user } = await requireCatalogAdmin()
  return <AdminShell email={user.email ?? ''}>{children}</AdminShell>
}
