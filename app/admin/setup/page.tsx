import type { Metadata } from 'next'
import Link from 'next/link'
import { BootstrapForm } from '@/components/admin/bootstrap-form'

export const metadata: Metadata = {
  title: 'First Administrator Setup | CBG Industries',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default function AdminSetupPage() {
  const isConfigured = Boolean(process.env.CBG_BOOTSTRAP_ADMIN_EMAIL)
  return (
    <main className="grid min-h-screen place-items-center bg-[#f2f2f0] px-5 py-12">
      <section className="w-full max-w-md border border-border bg-background p-6 sm:p-9">
        <Link href="/" className="inline-flex items-center gap-3" aria-label="CBG Industries homepage">
          <span aria-hidden="true" className="h-9 w-1 bg-primary" />
          <span className="flex flex-col leading-none"><span className="text-sm font-semibold tracking-[0.13em]">CBG</span><span className="mt-1 text-[0.58rem] font-medium tracking-[0.18em] text-muted-foreground">INDUSTRIES LTD</span></span>
        </Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.18em] text-primary">One-time setup</p>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.035em] text-foreground">Set up the first administrator</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">This one-time flow is limited to the email address configured by the project owner. Email confirmation is required before administrator access is granted.</p>
        <div className="mt-8">
          {isConfigured ? (
            <BootstrapForm />
          ) : (
            <p role="status" className="border border-border bg-muted/50 px-4 py-4 text-sm leading-6 text-muted-foreground">
              Administrator setup is not enabled yet. The project owner must configure <code className="font-mono text-foreground">CBG_BOOTSTRAP_ADMIN_EMAIL</code> before proceeding.
            </p>
          )}
        </div>
        <Link href="/admin/login" className="mt-6 inline-block text-sm font-semibold text-primary hover:underline">Back to sign in</Link>
      </section>
    </main>
  )
}
