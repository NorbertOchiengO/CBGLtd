import { createClient } from '@/lib/supabase/server'
import type { Tables } from '@/types/database'

export type CatalogueProduct = Tables<'products'> & {
  categories: Tables<'categories'>[]
}

export async function getCatalogue(includeUnpublished = false) {
  const supabase = await createClient()
  let productQuery = supabase
    .from('products')
    .select(
      'id,name,slug,short_description,description,images,specifications,availability_status,is_featured,is_published,created_at,updated_at',
    )
    .order('name')

  if (!includeUnpublished) {
    productQuery = productQuery.eq('is_published', true)
  }

  const { data: productRows, error: productError } = await productQuery
  if (productError) {
    throw new Error('Unable to load the product catalogue.')
  }

  const productIds = productRows.map((product) => product.id)
  const [categoryResult, assignmentResult] = await Promise.all([
    supabase
      .from('categories')
      .select('id,name,slug,description,image_url,is_active,created_at,updated_at')
      .order('name'),
    productIds.length
      ? supabase
          .from('product_categories')
          .select('product_id,category_id')
          .in('product_id', productIds)
      : Promise.resolve({ data: [], error: null }),
  ])

  if (categoryResult.error || assignmentResult.error) {
    throw new Error('Unable to load product categories.')
  }

  const categoriesById = new Map(categoryResult.data.map((category) => [category.id, category]))
  const categoriesByProductId = new Map<string, Tables<'categories'>[]>()

  for (const assignment of assignmentResult.data) {
    const category = categoriesById.get(assignment.category_id)
    if (!category) continue
    const current = categoriesByProductId.get(assignment.product_id) ?? []
    current.push(category)
    categoriesByProductId.set(assignment.product_id, current)
  }

  return {
    categories: categoryResult.data,
    products: productRows.map((product) => ({
      ...product,
      categories: categoriesByProductId.get(product.id) ?? [],
    })) satisfies CatalogueProduct[],
  }
}

export async function getProductBySlug(slug: string, includeUnpublished = false) {
  const supabase = await createClient()
  let productQuery = supabase
    .from('products')
    .select(
      'id,name,slug,short_description,description,images,specifications,availability_status,is_featured,is_published,created_at,updated_at',
    )
    .eq('slug', slug)

  if (!includeUnpublished) productQuery = productQuery.eq('is_published', true)

  const { data: product, error } = await productQuery.maybeSingle()
  if (error) throw new Error('Unable to load the product details.')
  if (!product) return null

  const [categoryResult, assignmentResult] = await Promise.all([
    supabase
      .from('categories')
      .select('id,name,slug,description,image_url,is_active,created_at,updated_at')
      .order('name'),
    supabase
      .from('product_categories')
      .select('category_id')
      .eq('product_id', product.id),
  ])

  if (categoryResult.error || assignmentResult.error) {
    throw new Error('Unable to load product categories.')
  }

  const categoryIds = new Set(assignmentResult.data.map((assignment) => assignment.category_id))
  return {
    ...product,
    categories: categoryResult.data.filter((category) => categoryIds.has(category.id)),
  } satisfies CatalogueProduct
}
