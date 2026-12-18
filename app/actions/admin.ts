'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireCatalogAdmin } from '@/lib/admin-auth'
import type { Json } from '@/types/database'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const productFieldsSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().min(1).max(180).regex(slugPattern),
  short_description: z.string().trim().max(240),
  description: z.string().trim().max(10000),
  availability_status: z.enum(['unconfirmed', 'available', 'limited', 'unavailable']),
  is_featured: z.boolean(),
  is_published: z.boolean(),
  images: z.array(z.string()).max(8),
  category_ids: z.array(z.string().uuid()).max(20),
})

const categorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z.string().trim().min(1).max(120).regex(slugPattern),
  description: z.string().trim().max(1000),
  image_url: z.string().trim().max(2000),
  is_active: z.boolean(),
})

function parseSpecifications(raw: string): Record<string, string> {
  const specifications: Record<string, string> = {}
  for (const [index, line] of raw.split('\n').entries()) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const separator = trimmed.indexOf(':')
    if (separator < 1) throw new Error(`Specification line ${index + 1} must use “Label: value”.`)
    const label = trimmed.slice(0, separator).trim()
    const value = trimmed.slice(separator + 1).trim()
    if (!label || !value || label.length > 80 || value.length > 500) {
      throw new Error(`Specification line ${index + 1} is not valid.`)
    }
    specifications[label] = value
  }
  return specifications
}

function isAllowedImageUrl(value: string) {
  if (!value) return true
  if (value.startsWith('/images/')) return true
  try {
    const url = new URL(value)
    const supabaseUrl = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!)
    return url.origin === supabaseUrl.origin && url.pathname.startsWith('/storage/v1/object/public/cbg-product-images/')
  } catch {
    return false
  }
}

function jsonArrayField(formData: FormData, key: string): unknown {
  try {
    return JSON.parse(String(formData.get(key) ?? '[]')) as unknown
  } catch {
    return null
  }
}

function invalidateCatalogue(slug?: string) {
  revalidatePath('/')
  revalidatePath('/products')
  revalidatePath('/admin')
  revalidatePath('/admin/products')
  if (slug) revalidatePath(`/products/${slug}`)
}

export type AdminActionResult = { ok: boolean; error?: string; id?: string }

export async function saveProductAction(formData: FormData): Promise<AdminActionResult> {
  const { supabase } = await requireCatalogAdmin()
  const id = String(formData.get('id') ?? '')
  const categoryIds = formData.getAll('category_id').map(String)
  let specifications: Record<string, string>
  try {
    specifications = parseSpecifications(String(formData.get('specifications') ?? ''))
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Specifications are invalid.' }
  }

  const images = jsonArrayField(formData, 'images')
  const parsed = productFieldsSchema.safeParse({
    name: String(formData.get('name') ?? ''),
    slug: String(formData.get('slug') ?? ''),
    short_description: String(formData.get('short_description') ?? ''),
    description: String(formData.get('description') ?? ''),
    availability_status: String(formData.get('availability_status') ?? 'unconfirmed'),
    is_featured: formData.get('is_featured') === 'on',
    is_published: formData.get('is_published') === 'on',
    images,
    category_ids: categoryIds,
  })

  if (!parsed.success) return { ok: false, error: 'Please check the product fields and try again.' }
  if (!parsed.data.images.every(isAllowedImageUrl)) {
    return { ok: false, error: 'Product images must be uploaded to the CBG image library.' }
  }

  const { data: productId, error } = await supabase.rpc('cbg_save_catalog_product', {
    p_product_id: id || null,
    p_name: parsed.data.name,
    p_slug: parsed.data.slug,
    p_short_description: parsed.data.short_description,
    p_description: parsed.data.description,
    p_images: parsed.data.images,
    p_specifications: specifications as Json,
    p_availability_status: parsed.data.availability_status,
    p_is_featured: parsed.data.is_featured,
    p_is_published: parsed.data.is_published,
    p_category_ids: parsed.data.category_ids,
  })
  if (error || !productId) {
    return { ok: false, error: 'The product could not be saved. Check that its name, slug, and categories are valid.' }
  }

  invalidateCatalogue(parsed.data.slug)
  return { ok: true, id: productId }
}

export async function deleteProductAction(id: string): Promise<AdminActionResult> {
  const { supabase } = await requireCatalogAdmin()
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: 'Invalid product.' }
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) return { ok: false, error: 'The product could not be deleted.' }
  invalidateCatalogue()
  return { ok: true }
}

export async function saveCategoryAction(formData: FormData): Promise<AdminActionResult> {
  const { supabase } = await requireCatalogAdmin()
  const id = String(formData.get('id') ?? '')
  const parsed = categorySchema.safeParse({
    name: String(formData.get('name') ?? ''),
    slug: String(formData.get('slug') ?? ''),
    description: String(formData.get('description') ?? ''),
    image_url: String(formData.get('image_url') ?? ''),
    is_active: formData.get('is_active') === 'on',
  })
  if (!parsed.success || !isAllowedImageUrl(parsed.data?.image_url ?? '')) {
    return { ok: false, error: 'Please check the category fields and image.' }
  }

  if (id && !z.string().uuid().safeParse(id).success) return { ok: false, error: 'Invalid category.' }
  const result = id
    ? await supabase.from('categories').update(parsed.data).eq('id', id).select('id').maybeSingle()
    : await supabase.from('categories').insert(parsed.data).select('id').single()
  if (result.error || !result.data) return { ok: false, error: 'The category could not be saved. Check that its slug is unique.' }

  invalidateCatalogue()
  revalidatePath('/admin/categories')
  return { ok: true, id: result.data.id }
}

export async function deleteCategoryAction(id: string): Promise<AdminActionResult> {
  const { supabase } = await requireCatalogAdmin()
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: 'Invalid category.' }
  const { count, error: countError } = await supabase
    .from('product_categories')
    .select('product_id', { count: 'exact', head: true })
    .eq('category_id', id)
  if (countError || (count ?? 0) > 0) return { ok: false, error: 'Remove this category from its products before deleting it.' }

  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) return { ok: false, error: 'The category could not be deleted.' }
  invalidateCatalogue()
  revalidatePath('/admin/categories')
  return { ok: true }
}

export async function updateEnquiryStatusAction(formData: FormData) {
  const { supabase } = await requireCatalogAdmin()
  const id = String(formData.get('id') ?? '')
  const status = z.enum(['new', 'in_progress', 'closed']).safeParse(String(formData.get('status') ?? ''))
  if (!z.string().uuid().safeParse(id).success || !status.success) return
  await supabase.from('enquiries').update({ status: status.data }).eq('id', id)
  revalidatePath('/admin/enquiries')
}
