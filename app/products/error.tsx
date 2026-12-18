'use client'

export default function ProductsError({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-[60vh] place-items-center bg-background px-5 py-16">
      <div className="max-w-lg text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Catalogue unavailable</p>
        <h1 className="mt-4 text-3xl font-medium tracking-[-0.035em] text-foreground">We couldn&apos;t load the products.</h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">Please try again. If this continues, the catalogue service may need attention.</p>
        <button type="button" onClick={reset} className="mt-7 min-h-11 bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Try again</button>
      </div>
    </main>
  )
}
