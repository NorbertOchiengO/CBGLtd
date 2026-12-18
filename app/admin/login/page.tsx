import type { Metadata } from 'next'
import Link from 'next/link'
import { LoginForm } from '@/components/admin/login-form'

export const metadata: Metadata = {
  title: 'Administrator Sign In | CBG Industries',
  robots: { index: false, follow: false },
}

type LoginPageProps = {
  searchParams: Promise<{ reason?: string }>
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  return (
    <main className="grid min-h-screen place-items-center bg-[#f2f2f0] px-5 py-12">
      <section className="w-full max-w-md border border-border bg-background p-6 sm:p-9">
        <Link href="/" className="inline-flex items-center gap-3" aria-label="CBG Industries homepage">
          <span aria-hidden="true" className="h-9 w-1 bg-primary" />
          <span className="flex flex-col leading-none">
            <span className="text-sm font-semibold tracking-[0.13em]">CBG</span>
            <span className="mt-1 text-[0.58rem] font-medium tracking-[0.18em] text-muted-foreground">INDUSTRIES LTD</span>
          </span>
        </Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Secure admin area</p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.035em] text-foreground">Administrator sign in</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Sign in with an account authorized to manage the CBG product catalogue.</p>
        <div className="mt-8"><LoginForm accessDenied={params.reason === 'access'} /></div>
        <p className="mt-6 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
          No public administrator registration. The one-time setup link is restricted to the configured bootstrap administrator email.
          {' '}<Link href="/admin/setup" className="font-semibold text-primary hover:underline">Set up the first administrator</Link>
        </p>
      </section>
    </main>
  )
}
