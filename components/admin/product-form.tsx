'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ImagePlus, LoaderCircle, Save, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { saveProductAction } from '@/app/actions/admin'
import { createClient } from '@/lib/supabase/client'
import type { Tables } from '@/types/database'

type ProductFormProps = {
  categories: Tables<'categories'>[]
  product?: Tables<'products'>
  categoryIds?: string[]
}

const acceptedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxFileSize = 5 * 1024 * 1024
const maxImageCount = 8

export function ProductForm({ categories, product, categoryIds = [] }: ProductFormProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [images, setImages] = useState(product?.images ?? [])
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [filePreviews, setFilePreviews] = useState<string[]>([])
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const previews = selectedFiles.map((file) => URL.createObjectURL(file))
    setFilePreviews(previews)
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview))
  }, [selectedFiles])

  function handleFilesChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    setError('')
    if (images.length + files.length > maxImageCount) {
      setError(`Choose no more than ${maxImageCount} product images.`)
      event.target.value = ''
      return
    }
    const invalidFile = files.find((file) => !acceptedTypes.has(file.type) || file.size > maxFileSize)
    if (invalidFile) {
      setError('Images must be JPG, PNG, or WebP files no larger than 5 MB each.')
      event.target.value = ''
      return
    }
    setSelectedFiles(files)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setError('')
    setStatus('Saving product…')
    setIsSubmitting(true)

    try {
      const uploadedImages: string[] = []
      if (selectedFiles.length) {
        setStatus('Uploading product images…')
        const supabase = createClient()
        for (const file of selectedFiles) {
          const extension = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp'
          const path = `products/${crypto.randomUUID()}.${extension}`
          const { error: uploadError } = await supabase.storage
            .from('cbg-product-images')
            .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type })
          if (uploadError) {
            setError('An image could not be uploaded. Check the file type, size, and administrator access.')
            setStatus('')
            return
          }
          const { data } = supabase.storage.from('cbg-product-images').getPublicUrl(path)
          uploadedImages.push(data.publicUrl)
        }
      }

      const formData = new FormData(form)
      formData.delete('image_files')
      formData.set('images', JSON.stringify([...images, ...uploadedImages]))
      const result = await saveProductAction(formData)
      if (!result.ok) {
        setError(result.error ?? 'The product could not be saved.')
        setStatus('')
        return
      }

      router.push('/admin/products')
      router.refresh()
    } catch {
      setError('The product could not be saved. Please try again.')
      setStatus('')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border border-border bg-background p-5 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="product-name" className="text-sm font-medium text-foreground">Product name</label>
          <input id="product-name" name="name" required maxLength={160} defaultValue={product?.name ?? ''} className="mt-2 min-h-12 w-full border border-border bg-background px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        </div>
        <div>
          <label htmlFor="product-slug" className="text-sm font-medium text-foreground">Product slug</label>
          <input id="product-slug" name="slug" required maxLength={180} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={product?.slug ?? ''} aria-describedby="slug-help" className="mt-2 min-h-12 w-full border border-border bg-background px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
          <p id="slug-help" className="mt-1 text-xs text-muted-foreground">Lowercase letters, numbers, and hyphens only.</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="short-description" className="text-sm font-medium text-foreground">Short description</label>
          <textarea id="short-description" name="short_description" rows={2} maxLength={240} defaultValue={product?.short_description ?? ''} className="mt-2 w-full resize-y border border-border bg-background px-3.5 py-3 text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="full-description" className="text-sm font-medium text-foreground">Full description</label>
          <textarea id="full-description" name="description" rows={6} maxLength={10000} defaultValue={product?.description ?? ''} className="mt-2 w-full resize-y border border-border bg-background px-3.5 py-3 text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        </div>
      </div>

      <fieldset className="mt-7 border-t border-border pt-6">
        <legend className="text-sm font-semibold text-foreground">Categories</legend>
        <p className="mt-1 text-xs text-muted-foreground">Choose one or more. Category assignments can be revised later.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <label key={category.id} className="flex min-h-12 items-center gap-3 border border-border px-3.5 text-sm text-foreground hover:bg-muted/60">
              <input type="checkbox" name="category_id" value={category.id} defaultChecked={categoryIds.includes(category.id)} className="size-4 accent-primary" />
              {category.name}{!category.is_active ? <span className="text-xs text-muted-foreground">(inactive)</span> : null}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-7 border-t border-border pt-6">
        <legend className="text-sm font-semibold text-foreground">Product images</legend>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">JPG, PNG, or WebP · up to 5 MB each · maximum {maxImageCount} images.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((image, index) => (
            <div key={`${image}-${index}`} className="relative aspect-square overflow-hidden border border-border bg-muted">
              <Image src={image} alt={`${product?.name ?? 'Product'} image ${index + 1}`} fill sizes="160px" className="object-cover" />
              <button type="button" onClick={() => setImages((current) => current.filter((_, imageIndex) => imageIndex !== index))} aria-label={`Remove product image ${index + 1}`} className="absolute right-2 top-2 flex size-8 items-center justify-center bg-white text-foreground shadow focus-visible:outline-2 focus-visible:outline-primary">
                <Trash2 aria-hidden="true" size={15} />
              </button>
            </div>
          ))}
          {filePreviews.map((preview, index) => (
            <div key={preview} className="relative aspect-square overflow-hidden border border-dashed border-primary bg-muted">
              <Image src={preview} alt={`New product image preview ${index + 1}`} fill sizes="160px" unoptimized className="object-cover" />
              <span className="absolute bottom-2 left-2 bg-white/90 px-2 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em]">New image</span>
            </div>
          ))}
        </div>
        <label htmlFor="image-files" className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 border border-border px-4 text-sm font-medium text-foreground hover:border-foreground/50">
          <ImagePlus aria-hidden="true" size={17} /> Choose product photos
        </label>
        <input ref={fileInputRef} id="image-files" name="image_files" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleFilesChange} className="sr-only" />
      </fieldset>

      <div className="mt-7 grid gap-5 border-t border-border pt-6 sm:grid-cols-2">
        <div>
          <label htmlFor="availability" className="text-sm font-medium text-foreground">Availability</label>
          <select id="availability" name="availability_status" defaultValue={product?.availability_status ?? 'unconfirmed'} className="mt-2 min-h-12 w-full border border-border bg-background px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
            <option value="unconfirmed">Unconfirmed</option>
            <option value="available">Available (confirmed)</option>
            <option value="limited">Limited (confirmed)</option>
            <option value="unavailable">Unavailable (confirmed)</option>
          </select>
        </div>
        <div>
          <label htmlFor="specifications" className="text-sm font-medium text-foreground">Specifications <span className="text-muted-foreground">(optional)</span></label>
          <textarea id="specifications" name="specifications" rows={3} defaultValue={product?.specifications && typeof product.specifications === 'object' && !Array.isArray(product.specifications) ? Object.entries(product.specifications).map(([key, value]) => `${key}: ${String(value)}`).join('\n') : ''} placeholder={'One per line, for example:\nMaterial: (confirmed value)'} className="mt-2 w-full resize-y border border-border bg-background px-3.5 py-3 text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
          <p className="mt-1 text-xs text-muted-foreground">Only enter details confirmed by CBG. Use “Label: value” on each line.</p>
        </div>
      </div>

      <fieldset className="mt-7 flex flex-wrap gap-5 border-t border-border pt-6">
        <legend className="text-sm font-semibold text-foreground">Catalogue status</legend>
        <label className="inline-flex min-h-11 items-center gap-3 text-sm text-foreground">
          <input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false} className="size-4 accent-primary" /> Feature on homepage
        </label>
        <label className="inline-flex min-h-11 items-center gap-3 text-sm text-foreground">
          <input type="checkbox" name="is_published" defaultChecked={product?.is_published ?? false} className="size-4 accent-primary" /> Publish product
        </label>
      </fieldset>

      {error ? <p role="alert" className="mt-6 border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-foreground">{error}</p> : null}
      <p className="mt-4 min-h-5 text-sm text-muted-foreground" aria-live="polite">{status}</p>
      <div className="mt-4 flex flex-wrap gap-3 border-t border-border pt-6">
        <button type="submit" disabled={isSubmitting} className="inline-flex min-h-12 items-center justify-center gap-2 bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {isSubmitting ? <LoaderCircle aria-hidden="true" size={16} className="animate-spin" /> : <Save aria-hidden="true" size={16} />}
          {isSubmitting ? 'Saving…' : 'Save product'}
        </button>
        <Link href="/admin/products" className="inline-flex min-h-12 items-center justify-center gap-2 border border-border px-5 text-sm font-semibold text-foreground hover:border-foreground/50">
          <ArrowLeft aria-hidden="true" size={16} /> Cancel
        </Link>
      </div>
    </form>
  )
}
