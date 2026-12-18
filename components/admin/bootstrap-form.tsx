'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle, Send } from 'lucide-react'

export function BootstrapForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSent(false)
    if (password.length < 12) {
      setError('Use a password with at least 12 characters.')
      return
    }
    if (password !== confirmation) {
      setError('The passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const result = (await response.json()) as { ok?: boolean; error?: string }
      if (!response.ok) {
        setError(result.error ?? 'The one-time administrator setup could not be started.')
        return
      }
      setSent(true)
    } catch {
      setError('The setup service could not be reached. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="border border-green-800/20 bg-green-50 px-5 py-5 text-sm leading-6 text-green-900" role="status">
        If the submitted address matches the configured administrator email, a confirmation link has been sent. Confirm it to activate administrator access.
        <button type="button" onClick={() => router.replace('/admin/login')} className="mt-4 block font-semibold underline underline-offset-4">Return to administrator sign in</button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="bootstrap-email" className="text-sm font-medium text-foreground">Configured administrator email</label>
        <input id="bootstrap-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 min-h-12 w-full border border-border bg-background px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
      </div>
      <div>
        <label htmlFor="bootstrap-password" className="text-sm font-medium text-foreground">Create password</label>
        <input id="bootstrap-password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 min-h-12 w-full border border-border bg-background px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        <p className="mt-1 text-xs text-muted-foreground">At least 12 characters. Choose a unique password.</p>
      </div>
      <div>
        <label htmlFor="bootstrap-confirm-password" className="text-sm font-medium text-foreground">Confirm password</label>
        <input id="bootstrap-confirm-password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="mt-2 min-h-12 w-full border border-border bg-background px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
      </div>
      {error ? <p role="alert" className="border border-primary/25 bg-primary/5 px-4 py-3 text-sm">{error}</p> : null}
      <button type="submit" disabled={isSubmitting} className="inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        {isSubmitting ? <LoaderCircle aria-hidden="true" size={17} className="animate-spin" /> : <Send aria-hidden="true" size={16} />}
        {isSubmitting ? 'Starting setup…' : 'Send verification email'}
      </button>
    </form>
  )
}
