export default function ProductsLoading() {
  return (
    <main aria-busy="true" aria-label="Loading product catalogue" className="min-h-screen bg-background">
      <div className="h-64 animate-pulse bg-muted" />
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
        <div className="h-4 w-32 animate-pulse bg-muted" />
        <div className="mt-4 h-14 max-w-2xl animate-pulse bg-muted" />
        <div className="mt-10 h-14 max-w-2xl animate-pulse bg-muted" />
        <div className="mt-8 flex flex-wrap gap-2">
          {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-10 w-36 animate-pulse bg-muted" />)}
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => <div key={index} className="aspect-[4/3] animate-pulse bg-muted" />)}
        </div>
      </div>
    </main>
  )
}
