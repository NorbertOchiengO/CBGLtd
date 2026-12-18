'use client'

import Image from 'next/image'
import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ImagePlus, LoaderCircle, Save } from 'lucide-react'
import { saveCategoryAction } from '@/app/actions/admin'
import { createClient } from '@/lib/supabase/client'
import type { Tables } from '@/types/database'

export function CategoryForm({ category }: { category?: Tables<'categories'> }) {
  const router = useRouter()
  const [imageUrl, setImageUrl] = useState(category?.image_url ?? '')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!imageFile) {
      setPreview('')
      return
    }
    const objectUrl = URL.createObjectURL(imageFile)
    setPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [imageFile])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setError('')
    setIsSaving(true)
    try {
      let nextImageUrl = imageUrl
      if (imageFile) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(imageFile.type) || imageFile.size > 5 * 1024 * 1024) {
          setError('Choose a JPG, PNG, or WebP image no larger than 5 MB.')
          return
        }
        const extension = imageFile.type === 'image/jpeg' ? 'jpg' : imageFile.type === 'image/png' ? 'png' : 'webp'
        const path = `categories/${crypto.randomUUID()}.${extension}`
        const supabase = createClient()
        const { error: uploadError } = await supabase.storage.from('cbg-product-images').upload(path, imageFile, {
          cacheControl: '3600', upsert: false, contentType: imageFile.type,
        })
        if (uploadError) {
          setError('The category image could not be uploaded. Check administrator access and file size.')
          return
        }
        nextImageUrl = supabase.storage.from('cbg-product-images').getPublicUrl(path).data.publicUrl
      }

      const formData = new FormData(form)
      formData.set('image_url', nextImageUrl)
      const result = await saveCategoryAction(formData)
      if (!result.ok) {
        setError(result.error ?? 'The category could not be saved.')
        return
      }
      router.refresh()
    } catch {
      setError('The category could not be saved. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const imageToShow = preview || imageUrl

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <input type="hidden" name="id" value={category?.id ?? ''} />
      <input type="hidden" name="image_url" value={imageUrl} readOnly />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`category-name-${category?.id ?? 'new'}`} className="text-sm font-medium text-foreground">Category name</label>
          <input id={`category-name-${category?.id ?? 'new'}`} name="name" required maxLength={100} defaultValue={category?.name ?? ''} className="mt-2 min-h-11 w-full border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        </div>
        <div>
          <label htmlFor={`category-slug-${category?.id ?? 'new'}`} className="text-sm font-medium text-foreground">Slug</label>
          <input id={`category-slug-${category?.id ?? 'new'}`} name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={120} defaultValue={category?.slug ?? ''} className="mt-2 min-h-11 w-full border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        </div>
      </div>
      <div>
        <label htmlFor={`category-description-${category?.id ?? 'new'}`} className="text-sm font-medium text-foreground">Description</label>
        <textarea id={`category-description-${category?.id ?? 'new'}`} name="description" rows={3} maxLength={1000} defaultValue={category?.description ?? ''} className="mt-2 w-full resize-y border border-border bg-background px-3 py-2.5 text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {imageToShow ? <div className="relative size-24 overflow-hidden border border-border bg-muted"><Image src={imageToShow} alt={`${category?.name ?? 'New category'} image preview`} fill sizes="96px" unoptimized={imageToShow.startsWith('blob:')} className="object-cover" /></div> : null}
        <div className="flex flex-col gap-2">
          <label htmlFor={`category-image-${category?.id ?? 'new'}`} className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-border px-3 text-xs font-semibold text-foreground hover:border-foreground/50">
            <ImagePlus aria-hidden="true" size={15} /> Upload category image
          </label>
          <input id={`category-image-${category?.id ?? 'new'}`} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} className="sr-only" />
          <p className="text-xs text-muted-foreground">JPG, PNG, or WebP · max 5 MB</p>
        </div>
      </div>
      <label className="inline-flex min-h-10 items-center gap-3 text-sm text-foreground">
        <input type="checkbox" name="is_active" defaultChecked={category?.is_active ?? true} className="size-4 accent-primary" /> Active category
      </label>
      {error ? <p role="alert" className="border border-primary/25 bg-primary/5 px-3 py-2 text-sm text-foreground">{error}</p> : null}
      <button type="submit" disabled={isSaving} className="inline-flex min-h-11 w-fit items-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        {isSaving ? <LoaderCircle aria-hidden="true" size={15} className="animate-spin" /> : <Save aria-hidden="true" size={15} />}
        {isSaving ? 'Saving…' : category ? 'Save category' : 'Add category'}
      </button>
    </form>
  )
}
