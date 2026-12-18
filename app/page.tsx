import { Homepage } from '@/components/marketing/homepage'
import { getCatalogue } from '@/lib/catalogue'

export default async function Page() {
  const { products, categories } = await getCatalogue()
  return (
    <Homepage
      categories={categories}
      featuredProducts={products.filter((product) => product.is_featured)}
    />
  )
}
