import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowUpRight, Boxes, FolderOpen, LayoutDashboard, MessageSquareText } from 'lucide-react'
import { signOutAction } from '@/app/actions/auth'

const navigation = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Boxes },
  { label: 'Categories', href: '/admin/categories', icon: FolderOpen },
  { label: 'Enquiries', href: '/admin/enquiries', icon: MessageSquareText },
]

export function AdminShell({ children, email }: { children: ReactNode; email: string }) {
  return (
    <div className="min-h-screen bg-[#f5f5f3] text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex min-h-[72px] max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          <Link href="/admin" className="flex items-center gap-3" aria-label="CBG admin dashboard">
            <span aria-hidden="true" className="h-9 w-1 bg-primary" />
            <span className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-[0.13em]">CBG</span>
              <span className="mt-1 text-[0.58rem] font-medium tracking-[0.18em] text-muted-foreground">CATALOGUE ADMIN</span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden max-w-[220px] truncate text-xs text-muted-foreground sm:block">{email}</span>
            <Link href="/" className="hidden items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground sm:inline-flex">
              Public site <ArrowUpRight aria-hidden="true" size={14} />
            </Link>
            <form action={signOutAction}>
              <button type="submit" className="min-h-10 border border-border px-3 text-xs font-semibold text-foreground hover:border-foreground/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:px-12 lg:py-10">
        <nav aria-label="Admin navigation" className="flex gap-2 overflow-x-auto border-b border-border pb-3 lg:flex-col lg:overflow-visible lg:border-0 lg:pb-0">
          {navigation.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} className="inline-flex min-h-10 shrink-0 items-center gap-3 px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary lg:min-h-11">
              <Icon aria-hidden="true" size={17} />
              {label}
            </Link>
          ))}
        </nav>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  )
}
