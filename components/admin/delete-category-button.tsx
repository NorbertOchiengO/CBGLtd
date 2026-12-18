'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { deleteCategoryAction } from '@/app/actions/admin'

export function DeleteCategoryButton({ id, name, isUsed }: { id: string; name: string; isUsed: boolean }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    if (isUsed) return
    if (!window.confirm(`Delete the unused “${name}” category?`)) return
    setError('')
    setIsDeleting(true)
    try {
      const result = await deleteCategoryAction(id)
      if (!result.ok) setError(result.error ?? 'Could not delete category.')
      else router.refresh()
    } catch {
      setError('Could not delete category. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button type="button" disabled={isUsed || isDeleting} onClick={handleDelete} title={isUsed ? 'Remove this category from its products before deleting it.' : undefined} className="min-h-9 border border-border px-3 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        {isDeleting ? 'Deleting…' : 'Delete'}
      </button>
      {error ? <p role="alert" className="max-w-40 text-right text-[0.65rem] text-primary">{error}</p> : null}
    </div>
  )
}
