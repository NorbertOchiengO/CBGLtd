export default function ProductDetailLoading() {
  return (
    <main aria-busy="true" aria-label="Loading product details" className="min-h-screen bg-background px-5 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="h-4 w-48 animate-pulse bg-muted" />
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <div className="aspect-square animate-pulse bg-muted" />
          <div className="flex flex-col gap-5 py-6">
            <div className="h-4 w-36 animate-pulse bg-muted" />
            <div className="h-12 max-w-lg animate-pulse bg-muted" />
            <div className="h-24 animate-pulse bg-muted" />
            <div className="h-12 w-48 animate-pulse bg-muted" />
            <div className="mt-8 h-28 animate-pulse bg-muted" />
          </div>
        </div>
      </div>
    </main>
  )
}
