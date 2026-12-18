'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { deleteProductAction } from '@/app/actions/admin'

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    if (!window.confirm(`Delete “${name}” from the catalogue? This cannot be undone.`)) return
    setIsDeleting(true)
    setError('')
    try {
      const result = await deleteProductAction(id)
      if (result.ok) router.refresh()
      else setError(result.error ?? 'Could not delete product.')
    } catch {
      setError('Could not delete product. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button type="button" onClick={handleDelete} disabled={isDeleting} className="min-h-9 border border-border px-3 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        {isDeleting ? 'Deleting…' : 'Delete'}
      </button>
      {error ? <p role="alert" className="max-w-40 text-right text-[0.65rem] text-primary">{error}</p> : null}
    </div>
  )
}
