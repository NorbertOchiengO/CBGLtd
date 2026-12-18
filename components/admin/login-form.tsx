'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

function getLoginError(error: unknown) {
  const details = (error ?? {}) as { code?: string; status?: number }
  if (details.code === 'email_not_confirmed') return 'Confirm your email address before signing in.'
  if (details.code === 'over_request_rate_limit' || details.status === 429) return 'Too many attempts. Wait a moment and try again.'
  if (details.code === 'invalid_credentials') return 'Invalid email or password.'
  return 'We could not sign you in. Please try again.'
}

export function LoginForm({ accessDenied = false }: { accessDenied?: boolean }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(accessDenied ? 'This account is not authorized to manage the catalogue.' : '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    const supabase = createClient()

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) {
        setError(getLoginError(signInError))
        return
      }
      if (!data.user) {
        setError('We could not verify your administrator account.')
        return
      }

      const { data: membership, error: membershipError } = await supabase
        .from('catalog_admins')
        .select('user_id')
        .eq('user_id', data.user.id)
        .maybeSingle()

      if (membershipError || !membership) {
        await supabase.auth.signOut()
        setError('This account is not authorized to manage the catalogue.')
        return
      }

      router.replace('/admin')
      router.refresh()
    } catch {
      setError('We could not connect to the sign-in service. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="admin-email" className="text-sm font-medium text-foreground">Email address</label>
        <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 min-h-12 w-full border border-border bg-background px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
      </div>
      <div>
        <label htmlFor="admin-password" className="text-sm font-medium text-foreground">Password</label>
        <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 min-h-12 w-full border border-border bg-background px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
      </div>
      {error ? <p role="alert" className="border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-foreground">{error}</p> : null}
      <button type="submit" disabled={isSubmitting} className="inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        {isSubmitting ? <LoaderCircle aria-hidden="true" size={17} className="animate-spin" /> : <ArrowRight aria-hidden="true" size={17} />}
        {isSubmitting ? 'Signing in…' : 'Sign in securely'}
      </button>
    </form>
  )
}
